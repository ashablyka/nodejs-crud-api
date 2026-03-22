import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import type { Store } from "../../shared/store/store.js";
import {
  createProductSchema,
  errorResponseSchema,
  noContentResponseSchema,
  productParamsSchema,
  productResponseSchema,
  productsResponseSchema,
  replaceProductSchema,
} from "./products.schema.js";
import { ProductsService } from "./products.service.js";
import { ProductsRepository } from "./products.repository.js";
import type { Product } from "./products.types.js";

export const productRoutes =
  (store: Store<Product>): FastifyPluginAsyncZod =>
  async (app) => {
    const productsRepository = new ProductsRepository(store);
    const productsService = new ProductsService(productsRepository);

    app.get(
      "/",
      {
        schema: {
          tags: ["Products"],
          summary: "Get all products",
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
          tags: ["Products"],
          summary: "Get product by ID",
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
          tags: ["Products"],
          summary: "Create a product",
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
          tags: ["Products"],
          summary: "Replace a product",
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
          tags: ["Products"],
          summary: "Delete a product",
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
