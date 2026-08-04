import { z } from "zod";

export const initiatePaymentSchema = {
  body: z.object({
    bookingId: z.string().uuid(),
    provider: z.enum(["STRIPE", "CHAPA"]),
  }),
};

export const verifyChapaSchema = {
  query: z.object({
    tx_ref: z.string().min(1),
  }),
};
