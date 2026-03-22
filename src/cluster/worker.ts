import cluster from "node:cluster";
import { setupGracefulShutdown } from "../shared/utils/index.js";
import { env } from "../config/env.js";

export const startWorker = async () => {
  const { buildApp } = await import("../app.js");
  const { RemoteStore } = await import("../shared/store/remote-store.js");

  const port = env.WORKER_PORT;
  const app = buildApp({
    logger: env.NODE_ENV !== "test",
    store: new RemoteStore(),
  });

  setupGracefulShutdown(app, async () => {
    cluster.disconnect();
  });

  try {
    await app.listen({ port });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};
