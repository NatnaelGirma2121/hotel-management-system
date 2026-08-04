import { Router } from "express";
import { paymentController } from "../controllers/payment.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.js";
import { initiatePaymentSchema, verifyChapaSchema } from "../validators/payment.validator.js";

const router = Router();

// --- Admin/Manager: full payments ledger ---
router.get("/", authenticate, authorize("ADMIN", "MANAGER"), paymentController.listAll);

// Starts a checkout with either provider; requires login (must own the booking).
router.post("/initiate", authenticate, validate(initiatePaymentSchema), paymentController.initiate);

// Chapa verify — public (Chapa's own redirect/callback hits this with no
// auth header), but it only ever re-confirms a transaction that already
// exists server-side; it can't be used to fabricate a payment.
router.get("/chapa/verify", validate(verifyChapaSchema), paymentController.chapaVerify);

// NOTE: POST /webhook/stripe is intentionally NOT registered here.
// Stripe's signature check needs the raw, unparsed body, so that route is
// wired directly onto the Express app in app.js, before express.json().

export default router;
