import { ApiError } from "../utils/ApiError.js";

/**
 * Validates req.body / req.query / req.params against a Zod schema and
 * replaces them with the parsed (and type-coerced) result.
 *
 * Usage:
 *   router.post("/", validate(createHotelSchema), controller.create);
 *
 * `schemas` shape: { body?: ZodSchema, query?: ZodSchema, params?: ZodSchema }
 */
export const validate = (schemas) => (req, res, next) => {
  for (const key of ["body", "query", "params"]) {
    const schema = schemas[key];
    if (!schema) continue;

    const result = schema.safeParse(req[key]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new ApiError(400, "Validation failed", details));
    }
    req[key] = result.data;
  }
  next();
};
