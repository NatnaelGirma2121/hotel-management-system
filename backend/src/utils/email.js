import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: process.env.SMTP_USER
    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    : undefined,
});

const send = async ({ to, subject, html }) => {
  // In development without SMTP configured, log instead of failing the
  // request — lets the rest of the auth flow be tested without real email.
  if (!process.env.SMTP_HOST) {
    // eslint-disable-next-line no-console
    console.log(`[email:dev] to=${to} subject="${subject}"\n${html}`);
    return;
  }
  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
};

export const sendVerificationEmail = (to, token) =>
  send({
    to,
    subject: "Verify your email",
    html: `<p>Welcome! Verify your email by visiting:</p>
           <p><a href="${env.clientUrl}/verify-email?token=${token}">${env.clientUrl}/verify-email?token=${token}</a></p>`,
  });

export const sendPasswordResetEmail = (to, token) =>
  send({
    to,
    subject: "Reset your password",
    html: `<p>Reset your password by visiting:</p>
           <p><a href="${env.clientUrl}/reset-password?token=${token}">${env.clientUrl}/reset-password?token=${token}</a></p>
           <p>This link expires in 1 hour. If you didn't request this, ignore this email.</p>`,
  });

export const sendBookingConfirmationEmail = (to, booking) =>
  send({
    to,
    subject: "Your booking is confirmed",
    html: `<p>Your stay is booked:</p>
           <ul>
             <li>Check-in: ${booking.checkIn.toDateString()}</li>
             <li>Check-out: ${booking.checkOut.toDateString()}</li>
             <li>Total: $${booking.totalPrice}</li>
           </ul>
           <p><a href="${env.clientUrl}/dashboard/bookings/${booking.id}">View your booking</a></p>`,
  });

export const sendBookingCancellationEmail = (to, booking) =>
  send({
    to,
    subject: "Your booking has been cancelled",
    html: `<p>Your booking for ${booking.checkIn.toDateString()} – ${booking.checkOut.toDateString()} has been cancelled.</p>
           <p>If this wasn't you, please contact us right away.</p>`,
  });

export const sendPaymentReceiptEmail = (to, { invoiceNumber, total }) =>
  send({
    to,
    subject: "Your payment receipt",
    html: `<p>Payment received. Invoice ${invoiceNumber}, total $${total}.</p>
           <p>Thank you for booking with us.</p>`,
  });
