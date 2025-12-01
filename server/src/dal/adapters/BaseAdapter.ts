export interface IDataAdapter<TRecord> {
  readonly name: string;
  init(): Promise<void>;
  list(table: string, filters?: Record<string, unknown>): Promise<TRecord[]>;
  getById(table: string, id: string): Promise<TRecord | null>;
  insert(table: string, data: TRecord): Promise<TRecord>;
  update(table: string, id: string, data: Partial<TRecord>): Promise<TRecord | null>;
  delete(table: string, id: string): Promise<boolean>;
}
