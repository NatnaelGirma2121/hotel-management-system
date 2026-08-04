import { Router } from "express";
import { bookingController } from "../controllers/booking.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";
import {
  createBookingSchema,
  idParamSchema,
  cancelBookingSchema,
  listBookingsQuerySchema,
  updateBookingStatusSchema,
} from "../validators/booking.validator.js";

const router = Router();

// Every booking route requires a logged-in user.
router.use(authenticate);

// --- Guest ---
router.post("/", validate(createBookingSchema), bookingController.create);
router.get("/mine", validate(listBookingsQuerySchema), bookingController.listMine);
router.get("/:id", validate(idParamSchema), bookingController.getById);
router.patch("/:id/cancel", validate(cancelBookingSchema), bookingController.cancel);

// --- Staff ---
router.get(
  "/",
  authorize("ADMIN", "MANAGER", "RECEPTIONIST"),
  validate(listBookingsQuerySchema),
  bookingController.listAll
);
router.patch(
  "/:id/status",
  authorize("ADMIN", "MANAGER", "RECEPTIONIST"),
  validate(updateBookingStatusSchema),
  bookingController.updateStatus
);

export default router;
