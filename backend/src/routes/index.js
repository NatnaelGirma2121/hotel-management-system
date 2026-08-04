import { Router } from "express";
import authRoutes from "./auth.routes.js";
import hotelRoutes from "./hotel.routes.js";
import roomRoutes from "./room.routes.js";
import bookingRoutes from "./booking.routes.js";
import paymentRoutes from "./payment.routes.js";
import reportRoutes from "./report.routes.js";
import employeeRoutes from "./employee.routes.js";
import reviewRoutes from "./review.routes.js";
import userRoutes from "./user.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ success: true, data: { status: "ok" } }));

router.use("/auth", authRoutes);
router.use("/hotels", hotelRoutes);
router.use("/rooms", roomRoutes);
router.use("/bookings", bookingRoutes);
router.use("/payments", paymentRoutes);
router.use("/reports", reportRoutes);
router.use("/employees", employeeRoutes);
router.use("/reviews", reviewRoutes);
router.use("/users", userRoutes);

// Further routes (notifications, settings) are added here as their
// modules land.

export default router;
