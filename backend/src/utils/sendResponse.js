/**
 * Consistent success envelope for every endpoint:
 *   { success: true, data, meta? }
 * `meta` is used for pagination (page, limit, total, totalPages).
 */
export const sendResponse = (res, statusCode, data, meta = undefined) => {
  return res.status(statusCode).json({
    success: true,
    data,
    ...(meta ? { meta } : {}),
  });
};
