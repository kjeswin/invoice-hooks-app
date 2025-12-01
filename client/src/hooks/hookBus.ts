export type HookHandler<TContext> = (context: TContext) => void | Promise<void>;

export class HookBus<TEvent extends string, TContext> {
  private readonly handlers = new Map<TEvent, HookHandler<TContext>[]>();

  on(event: TEvent, handler: HookHandler<TContext>) {
    const list = this.handlers.get(event) ?? [];
    list.push(handler);
    this.handlers.set(event, list);
  }

  async emit(event: TEvent, context: TContext) {
    const list = this.handlers.get(event) ?? [];
    for (const handler of list) {
      await handler(context);
    }
  }
}

export type InvoiceUiEvent = "invoice:beforeSubmit" | "invoice:afterSubmit" | "invoice:afterDelete";

export interface InvoiceUiContext {
  payload?: unknown;
  invoiceId?: string;
}

export const invoiceUiHookBus = new HookBus<InvoiceUiEvent, InvoiceUiContext>();

export const registerDefaultUiHooks = () => {
  if ((invoiceUiHookBus as any)._initialized) return;
  (invoiceUiHookBus as any)._initialized = true;
   invoiceUiHookBus.on("invoice:beforeSubmit", async ({ payload }) => {
    console.info("Invoice before submitted", payload);
  });
  invoiceUiHookBus.on("invoice:afterSubmit", async ({ payload }) => {
    console.info("Invoice submitted", payload);
  });
};
