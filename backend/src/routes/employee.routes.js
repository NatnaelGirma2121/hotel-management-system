import { Router } from "express";
import { employeeController } from "../controllers/employee.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";
import { createEmployeeSchema, updateEmployeeSchema, idParamSchema } from "../validators/employee.validator.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", employeeController.list);
router.get("/:id", validate(idParamSchema), employeeController.getById);
router.post("/", validate(createEmployeeSchema), employeeController.create);
router.put("/:id", validate(updateEmployeeSchema), employeeController.update);
router.delete("/:id", validate(idParamSchema), employeeController.remove);

export default router;
