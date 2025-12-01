import { v4 as uuid } from "uuid";
import { InvoiceRepository } from "../dal/InvoiceRepository";
import { HookManager } from "../hooks/HookManager";
import { InvoiceHookContext, InvoiceHookEvent } from "../hooks/hookTypes";
import {
  InvoiceFilters,
  InvoiceInput,
  InvoiceLineItem,
  InvoiceLineItemInput,
  InvoiceRecord,
  PaginatedResult,
  Pagination
} from "../types/invoice";
import { invoiceInputSchema, invoiceUpdateSchema } from "../schemas/invoiceSchemas";

const defaultPagination: Required<Pagination> = {
  page: 1,
  pageSize: 10
};

export class InvoiceService {
  constructor(private readonly repository: InvoiceRepository, private readonly hooks: HookManager<InvoiceHookEvent, InvoiceHookContext>) {}

  async list(filters: InvoiceFilters = {}, pagination: Pagination = {}): Promise<PaginatedResult<InvoiceRecord>> {
    const { page = defaultPagination.page, pageSize = defaultPagination.pageSize } = pagination;
    const rows = await this.repository.list(filters);
    const start = (page - 1) * pageSize;
    const items = rows.slice(start, start + pageSize);
    return {
      items,
      page,
      pageSize,
      total: rows.length,
      totalPages: Math.ceil(rows.length / pageSize) || 1
    };
  }

  getById(id: string) {
    return this.repository.getById(id);
  }

  async create(payload: InvoiceInput) {
    const parsed = invoiceInputSchema.parse(payload);
    const record = this.hydrateRecord(parsed);
    await this.hooks.run("invoice:beforeCreate", { action: "invoice:beforeCreate", input: parsed });
    const created = await this.repository.create(record);
    await this.hooks.run("invoice:afterCreate", { action: "invoice:afterCreate", input: parsed, result: created });
    return created;
  }

  async update(id: string, changes: Partial<InvoiceRecord>) {
    const parsed = invoiceUpdateSchema.parse(changes);
    const existing = await this.repository.getById(id);
    if (!existing) {
      throw new Error("Invoice not found");
    }
    const normalizedChanges = {
      ...parsed,
      lineItems: parsed.lineItems ? this.normalizeLineItems(parsed.lineItems) : undefined
    };
    await this.hooks.run("invoice:beforeUpdate", { action: "invoice:beforeUpdate", existing, changes: normalizedChanges });
    const next: InvoiceRecord = {
      ...existing,
      ...parsed,
      lineItems: parsed.lineItems ? this.normalizeLineItems(parsed.lineItems) : existing.lineItems
    };
    const withTotals = this.applyTotals(next);
    const updated = await this.repository.update(id, withTotals);
    await this.hooks.run("invoice:afterUpdate", { action: "invoice:afterUpdate", existing, result: updated });
    return updated;
  }

  async delete(id: string) {
    const existing = await this.repository.getById(id);
    if (!existing) {
      throw new Error("Invoice not found");
    }
    await this.hooks.run("invoice:beforeDelete", { action: "invoice:beforeDelete", existing });
    await this.repository.delete(id);
    await this.hooks.run("invoice:afterDelete", { action: "invoice:afterDelete", existing });
    return true;
  }

  private hydrateRecord(input: InvoiceInput): InvoiceRecord {
    return {
      ...input,
      id: uuid(),
      issuedAt: new Date().toISOString(),
      status: "draft",
      ...this.calculateTotals(input)
    };
  }

  private applyTotals(record: InvoiceRecord): InvoiceRecord {
    const totals = this.calculateTotals(record);
    return { ...record, ...totals };
  }

  private calculateTotals(input: InvoiceInput | InvoiceRecord) {
    const lineItems = this.normalizeLineItems(input.lineItems as (InvoiceLineItemInput | InvoiceLineItem)[]);
    const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
    const tax = Number((subtotal * 0.1).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));
    return { lineItems, subtotal, tax, total };
  }

  private normalizeLineItems(items: (InvoiceLineItemInput | InvoiceLineItem)[]): InvoiceLineItem[] {
    return items.map((item) => ({
      id: "id" in item ? item.id : uuid(),
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: Number((item.quantity * item.unitPrice).toFixed(2))
    }));
  }
}
