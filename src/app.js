import express from "express";

// endpoints
import { v1_models_endpoint, v1_show_endpoint } from "./endpoints/v1/models.js";
import { v1_chat_completions_endpoint } from "./endpoints/v1/chat_completions.js";
import { middleware_null } from "#root/src/middleware/middleware.js";
import morgan from "morgan";
import Logger from "./utils/logger.js";
import { initProviders } from "#root/src/api/init.js";

Logger.info("app", "Starting application initialization");
await initProviders();

const app = express.Router();
app.use(express.json());
app.use(morgan("dev")); // Logging middleware

// Register endpoint
const endpoint = (method, path, middleware, handler) => {
  const originalPath = path;
  path = (process.env.ENDPOINT_PREFIX || "") + path;
  Logger.debug("app", `Registering endpoint: ${method.toUpperCase()} ${path}`, {originalPath});
  app[method](path, middleware, handler);
};

// Root
endpoint("get", "/", middleware_null, (req, res) => res.send("Hi theres"));
endpoint("get", "/api/tags", middleware_null, v1_models_endpoint);
endpoint("post", "/api/show", middleware_null, v1_show_endpoint);
endpoint("post", "/api/chat", middleware_null, v1_chat_completions_endpoint);

Logger.info("app", "App started");

export default app;
