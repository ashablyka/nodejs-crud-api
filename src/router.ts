import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import type { Store } from "./shared/store/store.js";
import { productRoutes } from "./modules/products/products.route.js";
import type { Product } from "./modules/products/products.types.js";

export const router =
  (store: Store<Product>): FastifyPluginAsyncZod =>
  async (app) => {
    app.register(productRoutes(store), { prefix: "/products" });
  };
