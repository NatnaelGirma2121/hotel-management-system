import { Router } from "express";
import { reportController } from "../controllers/report.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate, authorize("ADMIN", "MANAGER"));

router.get("/overview", reportController.overview);

export default router;
