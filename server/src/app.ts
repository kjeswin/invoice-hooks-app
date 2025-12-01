import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { env } from "./config/env";
import { HookManager } from "./hooks/HookManager";
import { DalHookContext, DalHookEvent, InvoiceHookContext, InvoiceHookEvent } from "./hooks/hookTypes";
import { registerDefaultHooks } from "./hooks/registerHooks";
import { invoiceDalFactory } from "./dal/DataAccessLayer";
import { InvoiceRepository } from "./dal/InvoiceRepository";
import { InvoiceService } from "./bll/InvoiceService";
import { createInvoiceRouter } from "./routes/invoiceRoutes";
import { seedInvoices } from "./seed/seedService";
import { logger } from "./utils/logger";

export const buildApp = async () => {
  const app = express();
  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json());

  const dalHooks = new HookManager<DalHookEvent, DalHookContext>();
  const invoiceHooks = new HookManager<InvoiceHookEvent, InvoiceHookContext>();
  registerDefaultHooks(dalHooks, invoiceHooks);

  // Load plugins declared in plugins/registry.json
  try {
    // dynamic import to avoid circular issues
    const { loadPlugins } = await import('./plugins/loadPlugins');
    await loadPlugins({
      invoiceHookRegister: (event, handler) => invoiceHooks.register(event as any, handler),
      dalHookRegister: (event, handler) => dalHooks.register(event as any, handler)
    });
  } catch (err) {
    logger.info('No plugin loader available or failed to load plugins', err);
  }

  const dal = invoiceDalFactory(dalHooks);
  await dal.init();

  const repository = new InvoiceRepository(dal);
  const service = new InvoiceService(repository, invoiceHooks);
  await seedInvoices(service);

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", uptime: process.uptime(), adapter: dal.adapterName });
  });

  app.use("/api/invoices", createInvoiceRouter(service));

  app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
    logger.error("Unhandled error", error);
    res.status(400).json({ message: error.message ?? "Unexpected error" });
  });

  return { app, service };
};
