import Fastify from "fastify";

import { productRoutes } from "./modules/products/products.route.js";
import { AppError } from "./errors.js";

interface BuildAppOptions {
  logger: boolean;
}

export const buildApp = ({ logger }: BuildAppOptions) => {
  const app = Fastify({ logger });

  app.setNotFoundHandler((request, reply) => {
    reply
      .status(404)
      .send({ message: `Route ${request.method}:${request.url} not found` });
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({ message: error.message });
    }

    request.log.error(error);
    reply.code(500).send({ message: "Internal server error" });
  });

  app.register(productRoutes, { prefix: "/api/products" });

  return app;
};
