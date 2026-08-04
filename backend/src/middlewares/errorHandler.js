import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Single place that turns any thrown error into a consistent JSON response:
 *   { success: false, message, details?, stack? }
 *
 * - ApiError instances carry their own statusCode/details (expected errors:
 *   validation failures, "not found", auth failures, etc).
 * - Prisma errors (e.g. unique constraint violations) are translated into
 *   sensible HTTP statuses instead of leaking a raw 500 + stack trace.
 * - Anything else is an unexpected bug: logged in full, returned as a
 *   generic 500 so internals are never leaked to the client.
 */
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Prisma known request errors (P2002 = unique constraint, P2025 = not found, ...)
  if (err.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: `A record with this ${err.meta?.target?.join(", ") || "value"} already exists.`,
    });
  }
  if (err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "The requested record was not found.",
    });
  }

  // eslint-disable-next-line no-console
  console.error(err);

  return res.status(500).json({
    success: false,
    message: "Something went wrong. Please try again later.",
    ...(env.nodeEnv === "development" ? { stack: err.stack } : {}),
  });
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
};
