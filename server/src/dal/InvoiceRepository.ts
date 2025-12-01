import { DataAccessLayer } from "./DataAccessLayer";
import { InvoiceFilters, InvoiceRecord } from "../types/invoice";

export class InvoiceRepository {
  constructor(private readonly dal: DataAccessLayer<InvoiceRecord>) {}

  private normalizeRow(row: InvoiceRecord | (InvoiceRecord & { lineItems: string })): InvoiceRecord {
    if (typeof row.lineItems === "string") {
      return { ...row, lineItems: JSON.parse(row.lineItems) } as InvoiceRecord;
    }
    return row as InvoiceRecord;
  }

  async list(filters: InvoiceFilters = {}) {
    const where: Record<string, unknown> = {};
    if (filters.status) {
      where.status = filters.status;
    }
    const rows = (await this.dal.list(where)).map((row) => this.normalizeRow(row));
    if (!filters.search) {
      return rows;
    }
    const term = filters.search.toLowerCase();
    return rows.filter(
      (invoice) =>
        invoice.customerName.toLowerCase().includes(term) ||
        invoice.customerEmail.toLowerCase().includes(term) ||
        invoice.id.toLowerCase().includes(term)
    );
  }

  async getById(id: string) {
    const row = await this.dal.getById(id);
    return row ? this.normalizeRow(row) : null;
  }

  create(invoice: InvoiceRecord) {
    return this.dal.insert(invoice);
  }

  update(id: string, changes: Partial<InvoiceRecord>) {
    return this.dal.update(id, changes);
  }

  delete(id: string) {
    return this.dal.delete(id);
  }
}
