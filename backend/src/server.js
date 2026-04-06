import app from "./app.js";
import env from "./config/env.js";
import logger from "./config/logger.js";
import connectDb from "./db/connectDb.js";

const startServer = async () => {
  await connectDb();

  const server = app.listen(env.port, () => {
    logger.info(
      `Vidhyadhristi ERP API listening on port ${env.port} (${env.nodeEnv})`,
    );
  });

  const shutdown = (signal) => {
    logger.info(`Received ${signal}. Shutting down gracefully.`);
    server.close(() => {
      logger.info("HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

process.on("unhandledRejection", (error) => {
  logger.error({ err: error }, "Unhandled promise rejection");
  process.exit(1);
});

process.on("uncaughtException", (error) => {
  logger.error({ err: error }, "Uncaught exception");
  process.exit(1);
});

startServer().catch((error) => {
  logger.error({ err: error }, "Failed to start server");
  process.exit(1);
});

