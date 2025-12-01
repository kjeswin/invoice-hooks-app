export type HookHandler<TContext> = (context: TContext) => Promise<void> | void;

export class HookManager<TEvents extends string, TContext> {
  private readonly hooks: Map<TEvents, HookHandler<TContext>[]> = new Map();

  register(event: TEvents, handler: HookHandler<TContext>) {
    const existing = this.hooks.get(event) ?? [];
    existing.push(handler);
    this.hooks.set(event, existing);
  }

  async run(event: TEvents, context: TContext) {
    const handlers = this.hooks.get(event) ?? [];
    for (const handler of handlers) {
      await handler(context);
    }
  }

  clear(event?: TEvents) {
    if (event) {
      this.hooks.delete(event);
      return;
    }
    this.hooks.clear();
  }
}
