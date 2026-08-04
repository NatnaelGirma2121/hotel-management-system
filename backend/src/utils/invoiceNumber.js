import { prisma } from "../config/prisma.js";

/**
 * Human-readable, sortable invoice numbers: INV-20260803-A1B2C3
 * Collisions are astronomically unlikely (date + 6 random base36 chars),
 * but retried once just in case, since invoiceNumber is unique.
 */
export const generateInvoiceNumber = async () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  for (let attempt = 0; attempt < 3; attempt++) {
    const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
    const candidate = `INV-${datePart}-${suffix}`;
    const existing = await prisma.invoice.findUnique({ where: { invoiceNumber: candidate } });
    if (!existing) return candidate;
  }
  throw new Error("Could not generate a unique invoice number");
};
