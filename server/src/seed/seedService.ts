import { InvoiceService } from "../bll/InvoiceService";
import { env } from "../config/env";

const samples = [
  {
    customerName: "Acme Corp",
    customerEmail: "billing@acme.com",
    dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
    currency: "USD",
    lineItems: [
      { description: "Consulting", quantity: 10, unitPrice: 150 },
      { description: "Hosting", quantity: 1, unitPrice: 250 }
    ],
    notes: "Net 7"
  },
  {
    customerName: "Globex",
    customerEmail: "payables@globex.com",
    dueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
    currency: "EUR",
    lineItems: [{ description: "Support", quantity: 20, unitPrice: 90 }],
    notes: "Thanks for your business"
  }
];

export const seedInvoices = async (service: InvoiceService) => {
  if (!env.enableSeed) return;
  const existing = await service.list();
  if (existing.total > 0) return;
  for (const sample of samples) {
    await service.create(sample);
  }
};
