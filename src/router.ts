import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { productRoutes } from "./modules/products/products.route.js";

export const router: FastifyPluginAsyncZod = async (app) => {
  app.register(productRoutes, { prefix: "/products" });
};
