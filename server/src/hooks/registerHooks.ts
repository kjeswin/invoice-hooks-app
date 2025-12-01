import { HookManager } from "./HookManager";
import { DalHookContext, DalHookEvent, InvoiceHookContext, InvoiceHookEvent } from "./hookTypes";
import { logger } from "../utils/logger";

export const registerDefaultHooks = (
  dalHooks: HookManager<DalHookEvent, DalHookContext>,
  invoiceHooks: HookManager<InvoiceHookEvent, InvoiceHookContext>
) => {
  dalHooks.register("dal:before", async (ctx) => {
    logger.debug(`DAL before ${ctx.operation}`, ctx.payload);
  });

  dalHooks.register("dal:after", async (ctx) => {
    logger.debug(`DAL after ${ctx.operation}`, ctx.result);
  });

  dalHooks.register("dal:error", async (ctx) => {
    logger.error(`DAL error during ${ctx.operation}`, ctx.error);
  });

  invoiceHooks.register("invoice:beforeCreate", async (ctx) => {
    if (!ctx.input) return;
    if (!ctx.input.currency) {
      ctx.input.currency = "USD";
    }
  });

  invoiceHooks.register("invoice:afterCreate", async (ctx) => {
    logger.info("Invoice created", { invoiceId: ctx.result?.id });
  });
};
