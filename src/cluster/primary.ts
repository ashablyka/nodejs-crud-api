import cluster from "node:cluster";
import Fastify, { type FastifyRequest, type FastifyReply } from "fastify";
import replyFrom from "@fastify/reply-from";
import { env } from "../config/env.js";
import type {
  StoreRequest,
  StoreResponse,
} from "../shared/store/store-protocol.js";
import {
  AppError,
  BadGatewayError,
  ServiceUnavailableError,
} from "../shared/errors.js";
import { setupGracefulShutdown } from "../shared/utils/index.js";
import { handleStore } from "./store-handler.js";
import { createRoundRobinIterator } from "./round-robin.js";

export const startPrimary = async (workersCount: number) => {
  const balancer = Fastify({ logger: env.NODE_ENV !== "test" });
  await balancer.register(replyFrom);

  const store = new Map<string, unknown>();

  const aliveWorkerPorts = new Set(
    [...new Array(workersCount).keys()].map((i) => env.PORT + i + 1),
  );

  const workerIterator = createRoundRobinIterator(() => [...aliveWorkerPorts]);

  balancer.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send({ message: error.message });
    }

    request.log.error(error);
    reply.code(500).send({ message: "Internal server error" });
  });

  const proxyHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    const port = workerIterator.next();

    if (port === null) {
      throw new ServiceUnavailableError("No workers available");
    }

    try {
      return await reply.from(`http://127.0.0.1:${port}${request.url}`);
    } catch (error) {
      request.log.error(
        { err: error, workerPort: port },
        "Failed to proxy request to worker",
      );

      throw new BadGatewayError();
    }
  };

  balancer.all("/api/*", proxyHandler);

  const readyWorkers = [...new Array(workersCount).keys()].map((i) => {
    const port = env.PORT + i + 1;
    const worker = cluster.fork({ WORKER_PORT: String(port) });

    worker.on("message", (msg: StoreRequest) => {
      worker.send({
        requestId: msg.requestId,
        result: handleStore(store, msg),
      } satisfies StoreResponse);
    });

    worker.on("exit", (code, signal) => {
      aliveWorkerPorts.delete(port);

      balancer.log.error(
        {
          workerId: worker.id,
          workerPort: port,
          code,
          signal,
        },
        "Worker exited",
      );
    });

    return new Promise<void>((resolve, reject) => {
      worker.once("listening", () => resolve());
      worker.once("exit", (code) => {
        if (code !== 0)
          reject(new Error(`Worker on port ${port} exited with code ${code}`));
      });
    });
  });

  await Promise.all(readyWorkers);

  try {
    await balancer.listen({ port: env.PORT });
  } catch (err) {
    balancer.log.error(err);
    process.exit(1);
  }

  setupGracefulShutdown(balancer, async () => {
    const disconnects = Object.values(cluster.workers ?? {}).map(
      (worker) =>
        new Promise<void>((resolve) => {
          if (!worker) return resolve();
          worker.once("exit", () => resolve());
          worker.disconnect();
        }),
    );

    await Promise.all(disconnects);
    cluster.disconnect();
  });

  balancer.log.info(
    `Load balancer on :${env.PORT}, workers on :${[...aliveWorkerPorts].join(", :")}`,
  );
};
