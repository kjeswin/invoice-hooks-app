import { buildApp } from "./app";
import { env } from "./config/env";
import { logger } from "./utils/logger";

const start = async () => {
  const { app } = await buildApp();
  app.listen(env.port, () => logger.info(`API ready on http://localhost:${env.port}`));
};

start().catch((error) => {
  logger.error("Failed to start server", error);
  process.exit(1);
});
