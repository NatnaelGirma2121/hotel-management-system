/**
 * Throw this from anywhere (controllers, services) to produce a consistent
 * JSON error shape. The central errorHandler middleware knows how to read it.
 *
 *   throw new ApiError(404, "Room not found");
 *   throw new ApiError(400, "Invalid dates", { field: "checkIn" });
 */
export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true; // distinguishes expected errors from bugs
    Error.captureStackTrace(this, this.constructor);
  }
}
