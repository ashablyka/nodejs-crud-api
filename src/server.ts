import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { LocalStore } from "./shared/store/local-store.js";
import type { Product } from "./modules/products/products.types.js";
import { setupGracefulShutdown } from "./shared/utils/index.js";

const port = env.PORT;

const app = buildApp({ logger: true, store: new LocalStore<Product>() });

setupGracefulShutdown(app);

const start = async () => {
  try {
    await app.listen({ port });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
