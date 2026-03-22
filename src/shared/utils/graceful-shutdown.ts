import type { FastifyInstance } from "fastify";

export const setupGracefulShutdown = (
  app: FastifyInstance,
  onBeforeClose?: () => Promise<void>,
): void => {
  const shutdown = async () => {
    try {
      if (onBeforeClose) await onBeforeClose();
      await app.close();
    } catch (err) {
      app.log.error(err, "Error during graceful shutdown");
      process.exit(1);
    }
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};
