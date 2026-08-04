import { Router } from "express";
import { reviewController } from "../controllers/review.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";
import {
  createReviewSchema,
  idParamSchema,
  listReviewsQuerySchema,
  moderateReviewSchema,
} from "../validators/review.validator.js";

const router = Router();

// --- Guest: submit a review for a stay ---
router.post("/", authenticate, validate(createReviewSchema), reviewController.create);

// --- Admin: moderation queue ---
router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(listReviewsQuerySchema),
  reviewController.listForModeration
);
router.patch(
  "/:id/moderate",
  authenticate,
  authorize("ADMIN"),
  validate(moderateReviewSchema),
  reviewController.moderate
);
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(idParamSchema),
  reviewController.remove
);

export default router;
