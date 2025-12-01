export type InvoiceStatus = "draft" | "pending" | "paid" | "overdue" | "void";

export interface InvoiceLineItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total?: number;
}

export interface InvoiceDTO {
  id: string;
  customerName: string;
  customerEmail: string;
  dueDate: string;
  issuedAt: string;
  currency: string;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
}

export interface InvoiceFormInput {
  customerName: string;
  customerEmail: string;
  dueDate: string;
  currency: string;
  notes?: string;
  lineItems: InvoiceLineItem[];
}

export interface PaginatedInvoices {
  items: InvoiceDTO[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
