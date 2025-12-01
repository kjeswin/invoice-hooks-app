import { IDataAdapter } from "./BaseAdapter";

const deepClone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

export class MemoryAdapter<TRecord extends { id: string }> implements IDataAdapter<TRecord> {
  public readonly name = "memory";
  private readonly tables = new Map<string, Map<string, TRecord>>();

  async init() {
    return Promise.resolve();
  }

  private ensureTable(table: string) {
    if (!this.tables.has(table)) {
      this.tables.set(table, new Map());
    }
    return this.tables.get(table)!;
  }

  async list(table: string, filters: Record<string, unknown> = {}): Promise<TRecord[]> {
    const rows = Array.from(this.ensureTable(table).values());
    return rows.filter((row) =>
      Object.entries(filters).every(([key, value]) =>
        value === undefined || (row as Record<string, unknown>)[key] === value
      )
    );
  }

  async getById(table: string, id: string): Promise<TRecord | null> {
    return this.ensureTable(table).get(id) ?? null;
  }

  async insert(table: string, data: TRecord): Promise<TRecord> {
    this.ensureTable(table).set(data.id, deepClone(data));
    return data;
  }

  async update(table: string, id: string, data: Partial<TRecord>): Promise<TRecord | null> {
    const existing = this.ensureTable(table).get(id);
    if (!existing) return null;
    const updated = { ...existing, ...data } as TRecord;
    this.ensureTable(table).set(id, deepClone(updated));
    return updated;
  }

  async delete(table: string, id: string): Promise<boolean> {
    return this.ensureTable(table).delete(id);
  }
}
