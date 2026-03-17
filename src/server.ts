import { buildApp } from "./app.js";
import { env } from "./config/env.js";

const port = env.PORT;

const app = buildApp({ logger: true });

const start = async () => {
  try {
    await app.listen({ port });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
