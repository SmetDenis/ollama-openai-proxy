import express from "express";

import api from "./app.js";
import Logger from "./utils/logger.js";

const app = express();
const port = process.env.OLLAMA_PORT || 11435;

Logger.info("main", "Starting server initialization");
Logger.debug("main", "Server configuration", {
  port,
  nodeEnv: process.env.NODE_ENV,
  endpointPrefix: process.env.ENDPOINT_PREFIX,
});

app.use("/", api);

const main = app.listen(port, () => {
  const address = main.address();
  Logger.info("main", `Server successfully started on port ${port}`);
  Logger.info("main", `Environment: ${process.env.NODE_ENV}`);
  Logger.debug("main", "Server address info", address);
  console.log(`Server running on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Info: ${JSON.stringify(address)}`);
});

main.on("error", (error) => {
  Logger.error("main", "Server startup failed", {
    error: error.message,
    code: error.code,
  });
});

process.on("SIGTERM", () => {
  Logger.info("main", "Received SIGTERM, shutting down gracefully");
  main.close(() => {
    Logger.info("main", "Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  Logger.info("main", "Received SIGINT, shutting down gracefully");
  main.close(() => {
    Logger.info("main", "Server closed");
    process.exit(0);
  });
});
