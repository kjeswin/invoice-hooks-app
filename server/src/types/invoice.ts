export type InvoiceStatus = "draft" | "pending" | "paid" | "overdue" | "void";

export interface InvoiceLineItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceLineItem extends InvoiceLineItemInput {
  id: string;
  total: number;
}

export interface InvoiceInput {
  customerName: string;
  customerEmail: string;
  dueDate: string;
  currency: string;
  lineItems: InvoiceLineItemInput[];
  notes?: string;
}

export interface InvoiceRecord extends Omit<InvoiceInput, "lineItems"> {
  id: string;
  issuedAt: string;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  metadata?: Record<string, unknown>;
}

export interface InvoiceFilters {
  status?: InvoiceStatus;
  search?: string;
}

export interface Pagination {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
