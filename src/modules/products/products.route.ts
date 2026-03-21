import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import {
  createProductSchema,
  errorResponseSchema,
  noContentResponseSchema,
  productParamsSchema,
  productResponseSchema,
  productsResponseSchema,
  replaceProductSchema,
} from "./products.schema.js";
import { productsStore } from "./products.data.js";
import { ProductsService } from "./products.service.js";
import { ProductsRepository } from "./products.repository.js";

const productsRepository = new ProductsRepository(productsStore);
const productsService = new ProductsService(productsRepository);

export const productRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/",
    {
      schema: {
        response: {
          200: productsResponseSchema,
        },
      },
    },
    async (_request, reply) => {
      const products = await productsService.getAll();
      return reply.send(products);
    },
  );

  app.get(
    "/:id",
    {
      schema: {
        params: productParamsSchema,
        response: {
          200: productResponseSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const product = await productsService.getById(request.params.id);
      return reply.send(product);
    },
  );

  app.post(
    "/",
    {
      schema: {
        body: createProductSchema,
        response: {
          201: productResponseSchema,
          400: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const product = await productsService.create(request.body);
      return reply.status(201).send(product);
    },
  );

  app.put(
    "/:id",
    {
      schema: {
        params: productParamsSchema,
        body: replaceProductSchema,
        response: {
          200: productResponseSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const product = await productsService.replace(
        request.params.id,
        request.body,
      );
      return reply.send(product);
    },
  );

  app.delete(
    "/:id",
    {
      schema: {
        params: productParamsSchema,
        response: {
          204: noContentResponseSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      await productsService.delete(request.params.id);
      return reply.status(204).send();
    },
  );
};
