import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT ?? 3000),
  WORKER_PORT: Number(process.env.WORKER_PORT),
  NODE_ENV: process.env.NODE_ENV ?? "development",
};

export type Env = typeof env;
