import cors from "cors";
import express from "express";

import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { apiRouter } from "./routes/index.js";

export function createApp() {
  const app = express();
  const localhostPattern = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
  const allowedOrigins = new Set(env.frontendOrigins);
  const corsOptions: cors.CorsOptions = {
    origin(origin, callback) {
      const allowRequest =
        !origin ||
        allowedOrigins.has(origin) ||
        (env.NODE_ENV === "development" && localhostPattern.test(origin));

      callback(null, allowRequest);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
    optionsSuccessStatus: 204,
  };

  app.use(cors(corsOptions));
  app.options(/.*/, cors(corsOptions));
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", apiRouter);
  app.use(errorHandler);

  return app;
}
