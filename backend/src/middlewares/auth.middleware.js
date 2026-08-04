import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";

/**
 * Reads the Bearer access token, verifies it, and attaches the current
 * user to req.user. Every route that needs a logged-in user goes through
 * this first.
 */
export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required");
    }

    const token = header.slice("Bearer ".length);
    const payload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      throw new ApiError(401, "Authentication required");
    }

    req.user = { id: user.id, role: user.role, email: user.email };
    next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    next(new ApiError(401, "Invalid or expired access token"));
  }
};

/**
 * Role gate — use after `authenticate`. Accepts one or more allowed roles:
 *
 *   router.post("/", authenticate, authorize("ADMIN"), controller.create);
 *   router.get("/", authenticate, authorize("ADMIN", "MANAGER"), controller.list);
 */
export const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.user) return next(new ApiError(401, "Authentication required"));
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to perform this action"));
    }
    next();
  };
