import { z } from "zod";

export const invoiceStatusSchema = z.enum(["draft", "pending", "paid", "overdue", "void"]);

const lineItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative()
});

const dateString = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Invalid date"
});

export const invoiceInputSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  dueDate: dateString,
  currency: z.string().length(3),
  lineItems: z.array(lineItemSchema).min(1),
  notes: z.string().optional()
});

export const invoiceUpdateSchema = invoiceInputSchema.partial().extend({
  status: invoiceStatusSchema.optional()
});

export type InvoiceInputDTO = z.infer<typeof invoiceInputSchema>;
export type InvoiceUpdateDTO = z.infer<typeof invoiceUpdateSchema>;
