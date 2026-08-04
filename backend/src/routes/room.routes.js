import { Router } from "express";
import { roomController } from "../controllers/room.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";
import {
  createRoomSchema,
  updateRoomSchema,
  idParamSchema,
  listRoomsQuerySchema,
} from "../validators/room.validator.js";

const router = Router();

// --- Public ---
router.get("/", validate(listRoomsQuerySchema), roomController.list);
router.get("/:id", validate(idParamSchema), roomController.getById);

// --- Admin/Manager only: creating and deleting rooms is inventory-level ---
router.post(
  "/",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validate(createRoomSchema),
  roomController.create
);
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validate(idParamSchema),
  roomController.remove
);

// --- Admin/Manager/Receptionist: receptionists update room status day-to-day
// (e.g. marking a room CLEANING or MAINTENANCE) but shouldn't create/delete rooms ---
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER", "RECEPTIONIST"),
  validate(updateRoomSchema),
  roomController.update
);

export default router;
