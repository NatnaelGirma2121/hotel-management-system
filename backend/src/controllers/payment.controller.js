import { paymentService } from "../services/payment.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const paymentController = {
  listAll: asyncHandler(async (req, res) => {
    const { items, meta } = await paymentService.listAll(req.query);
    sendResponse(res, 200, items, meta);
  }),

  initiate: asyncHandler(async (req, res) => {
    const { bookingId, provider } = req.body;
    const booking = await paymentService.getBookingForPayment(bookingId, req.user.id);

    if (provider === "STRIPE") {
      const { checkoutUrl } = await paymentService.createStripeSession(booking, req.user);
      return sendResponse(res, 200, { checkoutUrl });
    }
    if (provider === "CHAPA") {
      const { checkoutUrl } = await paymentService.initializeChapaPayment(booking, req.user);
      return sendResponse(res, 200, { checkoutUrl });
    }
    throw new ApiError(400, "Unsupported payment provider");
  }),

  // Stripe calls this directly with the raw request body — see app.js,
  // where this route is mounted BEFORE express.json() so the body arrives
  // untouched for signature verification.
  stripeWebhook: asyncHandler(async (req, res) => {
    await paymentService.handleStripeWebhook(req.body, req.headers["stripe-signature"]);
    res.json({ received: true });
  }),

  // Chapa redirects the guest's browser here (and/or calls it as a
  // server-to-server callback) with ?tx_ref=... — we re-verify server-side
  // rather than trusting the redirect itself.
  chapaVerify: asyncHandler(async (req, res) => {
    const result = await paymentService.verifyChapaPayment(req.query.tx_ref);
    sendResponse(res, 200, result);
  }),
};
