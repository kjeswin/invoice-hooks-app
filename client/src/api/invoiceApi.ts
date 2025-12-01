import { httpClient } from "./httpClient";
import type { InvoiceDTO, InvoiceFormInput, PaginatedInvoices } from "../types/invoice";

const baseUrl = "/api/invoices";

const toQuery = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.append(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `${baseUrl}?${qs}` : baseUrl;
};

export const invoiceApi = {
  list: (params: { status?: string; search?: string; page?: number; pageSize?: number } = {}) =>
    httpClient.get(toQuery(params)) as Promise<PaginatedInvoices>,
  get: (id: string) => httpClient.get(`${baseUrl}/${id}`) as Promise<InvoiceDTO>,
  create: (payload: InvoiceFormInput) => httpClient.post(baseUrl, payload) as Promise<InvoiceDTO>,
  update: (id: string, payload: Partial<InvoiceFormInput>) =>
    httpClient.patch(`${baseUrl}/${id}`, payload) as Promise<InvoiceDTO>,
  remove: (id: string) => httpClient.delete(`${baseUrl}/${id}`)
};
