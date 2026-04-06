import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import pinoHttp from "pino-http";

import env from "./config/env.js";
import logger from "./config/logger.js";
import errorHandler from "./middlewares/errorHandler.js";
import notFound from "./middlewares/notFound.js";
import apiRoutes from "./routes/index.js";
import { sendSuccess } from "./utils/apiResponse.js";

const app = express();

const allowedOrigins = env.clientUrl
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    const corsError = new Error("Origin not allowed by CORS");
    corsError.statusCode = 403;
    callback(corsError);
  },
  credentials: true,
};

const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many requests. Please try again shortly.",
    });
  },
});

app.locals.refreshCookieName = env.refreshCookieName;

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(
  pinoHttp({
    logger,
  }),
);

app.get("/health", (_req, res) => {
  sendSuccess(res, {
    message: "Vidhyadhristi ERP API is healthy.",
    data: {
      uptime: process.uptime(),
      environment: env.nodeEnv,
    },
  });
});

app.use(env.apiPrefix, apiLimiter, apiRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
