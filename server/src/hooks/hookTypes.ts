import { InvoiceInput, InvoiceRecord } from "../types/invoice";

export type DalHookEvent = "dal:before" | "dal:after" | "dal:error";

export interface DalHookContext<TPayload = unknown, TResult = unknown> {
  operation: string;
  adapter: string;
  payload?: TPayload;
  result?: TResult;
  metadata?: Record<string, unknown>;
  error?: unknown;
}

export type InvoiceHookEvent =
  | "invoice:beforeCreate"
  | "invoice:afterCreate"
  | "invoice:beforeUpdate"
  | "invoice:afterUpdate"
  | "invoice:beforeDelete"
  | "invoice:afterDelete";

export interface InvoiceHookContext {
  action: InvoiceHookEvent;
  input?: InvoiceInput;
  existing?: InvoiceRecord | null;
  result?: InvoiceRecord | null;
  changes?: Partial<InvoiceRecord>;
}
