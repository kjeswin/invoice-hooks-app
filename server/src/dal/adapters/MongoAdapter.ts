import { Collection, MongoClient } from "mongodb";
import { IDataAdapter } from "./BaseAdapter";

export class MongoAdapter<TRecord extends { id: string }> implements IDataAdapter<TRecord> {
  public readonly name = "mongo";
  private client: MongoClient;
  private collection!: Collection<TRecord>;

  constructor(uri: string, private readonly dbName = "invoice_hooks", private readonly collectionName = "invoices") {
    this.client = new MongoClient(uri);
  }

  async init() {
    await this.client.connect();
    const db = this.client.db(this.dbName);
    this.collection = db.collection<TRecord>(this.collectionName);
    await this.collection.createIndex({ id: 1 }, { unique: true });
  }

  async list(_table: string, filters: Record<string, unknown> = {}): Promise<TRecord[]> {
    const results = await this.collection.find(filters as any).toArray();
    return results as TRecord[];
  }

  async getById(_table: string, id: string): Promise<TRecord | null> {
    const result = await this.collection.findOne({ id } as any);
    return (result as TRecord | null) ?? null;
  }

  async insert(_table: string, data: TRecord): Promise<TRecord> {
    await this.collection.insertOne(data as any);
    return data;
  }

  async update(_table: string, id: string, data: Partial<TRecord>): Promise<TRecord | null> {
    const result = await (this.collection.findOneAndUpdate({ id } as any, { $set: data as any }, { returnDocument: "after" }) as any);
    return (result as TRecord | null) ?? null;
  }

  async delete(_table: string, id: string): Promise<boolean> {
    const result = await this.collection.deleteOne({ id } as any);
    return result.deletedCount === 1;
  }
}
