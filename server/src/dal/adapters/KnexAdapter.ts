import type { Knex } from "knex";
import { IDataAdapter } from "./BaseAdapter";

const TABLE = "invoices";

export class KnexAdapter<TRecord extends { id: string }> implements IDataAdapter<TRecord> {
  public readonly name = "knex";

  constructor(private readonly db: Knex) {}

  async init() {
    const hasTable = await this.db.schema.hasTable(TABLE);
    if (!hasTable) {
      await this.db.schema.createTable(TABLE, (table) => {
        table.string("id").primary();
        table.string("customerName");
        table.string("customerEmail");
        table.string("currency");
        table.string("dueDate");
        table.string("issuedAt");
        table.string("status");
        table.decimal("subtotal");
        table.decimal("tax");
        table.decimal("total");
        table.text("lineItems");
        table.text("notes");
        table.json("metadata");
      });
    }
  }

  private serialize(data: Partial<TRecord>) {
    if ("lineItems" in data && data.lineItems) {
      return { ...data, lineItems: JSON.stringify(data.lineItems) };
    }
    return data;
  }

  private supportsReturning() {
    const client = this.db.client.config.client;
    return ["pg", "postgresql", "oracledb", "mssql"].includes(String(client));
  }

  async list(table: string, filters: Record<string, unknown> = {}): Promise<TRecord[]> {
    const rows = await this.db(table).where(filters) as unknown as TRecord[];
    return rows;
  }

  async getById(table: string, id: string): Promise<TRecord | null> {
    const record = (await this.db(table).where({ id } as any).first()) as TRecord | undefined;
    return record ?? null;
  }

  async insert(table: string, data: TRecord): Promise<TRecord> {
    const payload = this.serialize(data);
    if (this.supportsReturning()) {
      const [record] = await this.db(table).insert(payload as any).returning("*") as any;
      return record;
    }
    await this.db(table).insert(payload as any);
    return data;
  }

  async update(table: string, id: string, data: Partial<TRecord>): Promise<TRecord | null> {
    const payload = this.serialize(data);
    if (this.supportsReturning()) {
      const [record] = await this.db(table).where({ id } as any).update(payload as any).returning("*") as any;
      return (record as TRecord) ?? null;
    }
    await this.db(table).where({ id } as any).update(payload as any);
    return this.getById(table, id);
  }

  async delete(table: string, id: string): Promise<boolean> {
    const deleted = await this.db(table).where({ id } as any).delete();
    return deleted > 0;
  }
}
