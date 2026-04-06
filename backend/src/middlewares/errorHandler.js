import logger from "../config/logger.js";
import ApiError from "../utils/apiError.js";

const errorHandler = (error, _req, res, _next) => {
  const statusCode =
    error instanceof ApiError ? error.statusCode : error.statusCode ?? 500;

  const message =
    error instanceof ApiError
      ? error.message
      : error.name === "JsonWebTokenError"
        ? "Authentication token is invalid."
        : error.name === "TokenExpiredError"
          ? "Authentication token has expired."
          : error.name === "ValidationError"
            ? "Validation failed."
            : error.code === 11000
              ? "A record with that value already exists."
              : "Internal server error.";

  logger.error({ err: error }, message);

  res.status(statusCode).json({
    success: false,
    message,
    errors: error.details ?? undefined,
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
  });
};

export default errorHandler;

