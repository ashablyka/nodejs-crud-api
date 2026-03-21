import Fastify, { type FastifyError } from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";

import { router } from "./router.js";
import { AppError } from "./errors.js";

interface BuildAppOptions {
  logger: boolean;
}

export const buildApp = ({ logger }: BuildAppOptions) => {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.setNotFoundHandler((request, reply) => {
    reply
      .code(404)
      .send({ message: `Route ${request.method} ${request.url} not found` });
  });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send({ message: error.message });
    }

    if (error.validation) {
      return reply.code(400).send({ message: error.message });
    }

    request.log.error(error);
    reply.code(500).send({ message: "Internal server error" });
  });

  app.register(router, { prefix: "/api" });

  return app;
};
