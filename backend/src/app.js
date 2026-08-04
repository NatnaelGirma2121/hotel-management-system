import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { paymentController } from "./controllers/payment.controller.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

const app = express();

// --- Security & parsing middleware ---
app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true, // needed so the refresh-token cookie can be sent
  })
);

// Stripe webhook MUST be registered before express.json(): Stripe signs
// the exact raw request bytes, so by the time a JSON-parsing middleware
// has re-serialized the body, signature verification would fail.
app.post(
  "/api/v1/payments/webhook/stripe",
  express.raw({ type: "application/json" }),
  paymentController.stripeWebhook
);

app.use(express.json({ limit: "10kb" })); // small limit: this API doesn't need large JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // reads the httpOnly refresh-token cookie into req.cookies

// --- Logging ---
if (env.nodeEnv === "development") {
  app.use(morgan("dev"));
}

// --- Rate limiting on all /api traffic ---
app.use("/api", apiLimiter);

// --- Routes ---
app.use("/api/v1", routes);

// --- 404 + error handling (must be last) ---
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
