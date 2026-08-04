import Stripe from "stripe";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { generateInvoiceNumber } from "../utils/invoiceNumber.js";
import { sendBookingConfirmationEmail, sendPaymentReceiptEmail } from "../utils/email.js";

const stripe = env.stripe.secretKey ? new Stripe(env.stripe.secretKey) : null;
const TAX_RATE = 0.0; // no tax modeled yet — kept as a named constant, not a magic 0

/**
 * Shared by both providers once a charge is confirmed: mark the booking
 * CONFIRMED, record the Payment, generate the Invoice, and notify the guest.
 * Idempotent — safe to call twice for the same bookingId (e.g. a retried
 * webhook) because it checks for an existing successful Payment first.
 */
async function finalizeSuccessfulPayment({ bookingId, provider, providerRef, amount, currency }) {
  return prisma.$transaction(async (tx) => {
    const existingByRef = await tx.payment.findFirst({ where: { providerRef } });
    if (existingByRef?.status === "SUCCEEDED") return existingByRef; // webhook/verify retry, no-op

    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { user: true, invoice: true },
    });
    if (!booking) throw new ApiError(404, "Booking not found");
    if (booking.status === "CONFIRMED" && booking.invoice) {
      // Already finalized via a different providerRef/race — don't double-invoice.
      return existingByRef ?? (await tx.payment.findFirst({ where: { bookingId, status: "SUCCEEDED" } }));
    }

    const payment = existingByRef
      ? await tx.payment.update({
          where: { id: existingByRef.id },
          data: { status: "SUCCEEDED", amount, currency, paidAt: new Date() },
        })
      : await tx.payment.create({
          data: { bookingId, provider, providerRef, amount, currency, status: "SUCCEEDED", paidAt: new Date() },
        });

    await tx.booking.update({ where: { id: bookingId }, data: { status: "CONFIRMED" } });

    const subtotal = Number(booking.totalPrice);
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const invoiceNumber = await generateInvoiceNumber();
    const invoice = await tx.invoice.create({
      data: {
        bookingId,
        invoiceNumber,
        subtotal,
        tax,
        total: subtotal + tax,
      },
    });

    await tx.notification.create({
      data: {
        userId: booking.userId,
        type: "PAYMENT_RECEIPT",
        title: "Payment received",
        message: `Invoice ${invoiceNumber} — $${invoice.total} paid.`,
      },
    });

    // Fire-and-forget: emails should never roll back a successful payment.
    sendBookingConfirmationEmail(booking.user.email, booking).catch(() => {});
    sendPaymentReceiptEmail(booking.user.email, invoice).catch(() => {});

    return payment;
  });
}

export const paymentService = {
  async listAll({ page = 1, limit = 20, status } = {}) {
    const where = { ...(status ? { status } : {}) };
    const [items, total] = await prisma.$transaction([
      prisma.payment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          booking: {
            include: {
              user: { select: { firstName: true, lastName: true, email: true } },
              room: { include: { hotel: { select: { name: true } } } },
            },
          },
        },
      }),
      prisma.payment.count({ where }),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async getBookingForPayment(bookingId, userId) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { room: { include: { hotel: true } } },
    });
    if (!booking) throw new ApiError(404, "Booking not found");
    if (booking.userId !== userId) throw new ApiError(403, "This booking doesn't belong to you");
    if (booking.status !== "PENDING") {
      throw new ApiError(400, `Booking is already ${booking.status.toLowerCase()}`);
    }
    return booking;
  },

  // --- Stripe -----------------------------------------------------------

  async createStripeSession(booking, user) {
    if (!stripe) throw new ApiError(500, "Stripe is not configured on this server");

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: Math.round(Number(booking.totalPrice) * 100),
            product_data: {
              name: `${booking.room.hotel.name} — Room ${booking.room.roomNumber}`,
              description: `${booking.checkIn.toDateString()} to ${booking.checkOut.toDateString()}`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: { bookingId: booking.id },
      success_url: `${env.clientUrl}/dashboard/bookings/${booking.id}?payment=success`,
      cancel_url: `${env.clientUrl}/dashboard/bookings/${booking.id}?payment=cancelled`,
    });

    return { checkoutUrl: session.url };
  },

  /**
   * Called from the raw-body webhook route in app.js (signature verification
   * needs the untouched request body, so it can't go through express.json()).
   */
  async handleStripeWebhook(rawBody, signature) {
    if (!stripe) throw new ApiError(500, "Stripe is not configured on this server");

    let event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, env.stripe.webhookSecret);
    } catch {
      throw new ApiError(400, "Invalid Stripe webhook signature");
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      await finalizeSuccessfulPayment({
        bookingId: session.metadata.bookingId,
        provider: "STRIPE",
        providerRef: session.payment_intent || session.id,
        amount: session.amount_total / 100,
        currency: session.currency?.toUpperCase() || "USD",
      });
    }
    // Other event types (payment_failed, etc.) are intentionally not
    // handled yet — the booking simply stays PENDING and the guest can
    // retry, which is the same outcome as never starting checkout.
  },

  // --- Chapa --------------------------------------------------------------

  async initializeChapaPayment(booking, user) {
    if (!env.chapa.secretKey) throw new ApiError(500, "Chapa is not configured on this server");

    const txRef = `booking-${booking.id}-${Date.now()}`;
    const response = await fetch("https://api.chapa.co/v1/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.chapa.secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Number(booking.totalPrice).toFixed(2),
        currency: "ETB",
        email: user.email,
        first_name: user.firstName,
        last_name: user.lastName,
        tx_ref: txRef,
        callback_url: `${env.clientUrl.replace("localhost:5173", "localhost:5000")}/api/v1/payments/chapa/verify?tx_ref=${txRef}`,
        return_url: `${env.clientUrl}/dashboard/bookings/${booking.id}?payment=processing`,
        customization: { title: "Hotel booking", description: "Room payment" },
      }),
    });

    const data = await response.json();
    if (data.status !== "success") {
      throw new ApiError(502, "Could not start Chapa payment");
    }

    // Stash the tx_ref so verify() can map it back to this booking without
    // trusting anything the client sends.
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: "CHAPA",
        providerRef: txRef,
        amount: booking.totalPrice,
        currency: "ETB",
        status: "PENDING",
      },
    });

    return { checkoutUrl: data.data.checkout_url };
  },

  async verifyChapaPayment(txRef) {
    if (!env.chapa.secretKey) throw new ApiError(500, "Chapa is not configured on this server");

    const response = await fetch(`https://api.chapa.co/v1/transaction/verify/${txRef}`, {
      headers: { Authorization: `Bearer ${env.chapa.secretKey}` },
    });
    const data = await response.json();

    const pendingPayment = await prisma.payment.findFirst({ where: { providerRef: txRef } });
    if (!pendingPayment) throw new ApiError(404, "No matching payment record for this transaction");

    if (data.status === "success" && data.data?.status === "success") {
      await finalizeSuccessfulPayment({
        bookingId: pendingPayment.bookingId,
        provider: "CHAPA",
        providerRef: txRef,
        amount: Number(data.data.amount),
        currency: data.data.currency || "ETB",
      });
      return { verified: true };
    }

    await prisma.payment.update({ where: { id: pendingPayment.id }, data: { status: "FAILED" } });
    return { verified: false };
  },
};
