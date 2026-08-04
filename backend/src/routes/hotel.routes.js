import { Router } from "express";
import { hotelController } from "../controllers/hotel.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";
import {
  createHotelSchema,
  updateHotelSchema,
  idParamSchema,
  listHotelsQuerySchema,
} from "../validators/hotel.validator.js";

const router = Router();

// --- Public ---
router.get("/", validate(listHotelsQuerySchema), hotelController.list);
router.get("/:id", validate(idParamSchema), hotelController.getById);

// --- Admin-only ---
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createHotelSchema),
  hotelController.create
);
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(updateHotelSchema),
  hotelController.update
);
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(idParamSchema),
  hotelController.remove
);

export default router;
