/**
 * Wraps an async Express handler so any rejected promise is forwarded to
 * next(err) automatically, instead of every controller needing its own
 * try/catch. Usage:
 *
 *   router.get("/", asyncHandler(async (req, res) => { ... }));
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
