import { HookManager } from "../hooks/HookManager";
import { DalHookContext, DalHookEvent } from "../hooks/hookTypes";
import { env } from "../config/env";
import { createKnexInstance, resolveClient } from "../config/database";
import { IDataAdapter } from "./adapters/BaseAdapter";
import { MemoryAdapter } from "./adapters/MemoryAdapter";
import { KnexAdapter } from "./adapters/KnexAdapter";
import { MongoAdapter } from "./adapters/MongoAdapter";
import { InvoiceRecord } from "../types/invoice";

export class DataAccessLayer<TRecord extends { id: string }> {
  private readonly adapter: IDataAdapter<TRecord>;

  constructor(private readonly table: string, private readonly hooks: HookManager<DalHookEvent, DalHookContext>) {
    this.adapter = this.buildAdapter();
  }

  async init() {
    await this.adapter.init();
  }

  get adapterName() {
    return this.adapter.name;
  }

  private buildAdapter(): IDataAdapter<TRecord> {
    const client = resolveClient();
    if (client === "memory") {
      return new MemoryAdapter<TRecord>();
    }

    if (client === "mongo") {
      if (!env.mongoUri) {
        throw new Error("MONGO_URI is required for Mongo adapter");
      }
      return new MongoAdapter<TRecord>(env.mongoUri);
    }

    const knex = createKnexInstance();
    if (!knex) {
      throw new Error(`Unable to configure knex for client ${client}`);
    }
    return new KnexAdapter<TRecord>(knex);
  }

  private async runWithHooks<TResult>(operation: string, payload: unknown, executor: () => Promise<TResult>) {
    const baseContext: DalHookContext = { operation, adapter: this.adapter.name, payload };
    await this.hooks.run("dal:before", baseContext);
    try {
      const result = await executor();
      await this.hooks.run("dal:after", { ...baseContext, result });
      return result;
    } catch (error) {
      await this.hooks.run("dal:error", { ...baseContext, error });
      throw error;
    }
  }

  list(filters?: Record<string, unknown>) {
    return this.runWithHooks("list", filters, () => this.adapter.list(this.table, filters));
  }

  getById(id: string) {
    return this.runWithHooks("getById", { id }, () => this.adapter.getById(this.table, id));
  }

  insert(data: TRecord) {
    return this.runWithHooks("insert", data, () => this.adapter.insert(this.table, data));
  }

  update(id: string, data: Partial<TRecord>) {
    return this.runWithHooks("update", { id, data }, () => this.adapter.update(this.table, id, data));
  }

  delete(id: string) {
    return this.runWithHooks("delete", { id }, () => this.adapter.delete(this.table, id));
  }
}

export const invoiceDalFactory = (hooks: HookManager<DalHookEvent, DalHookContext>) => {
  const dal = new DataAccessLayer<InvoiceRecord>("invoices", hooks);
  return dal;
};
