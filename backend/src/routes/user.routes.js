import { Router } from "express";
import { userController } from "../controllers/user.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/customers", authenticate, authorize("ADMIN", "MANAGER"), userController.listCustomers);

export default router;
