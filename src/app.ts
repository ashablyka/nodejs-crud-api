import Fastify, { type FastifyError } from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";

import type { Store } from "./shared/store/store.js";
import type { Product } from "./modules/products/products.types.js";
import { router } from "./router.js";
import { AppError, NotFoundError } from "./shared/errors.js";

interface BuildAppOptions {
  logger: boolean;
  store: Store<Product>;
}

export const buildApp = ({ logger, store }: BuildAppOptions) => {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.setNotFoundHandler((request) => {
    throw new NotFoundError(
      `Route ${request.method} ${request.url} not found`,
    );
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

  app.register(router(store), { prefix: "/api" });

  return app;
};
