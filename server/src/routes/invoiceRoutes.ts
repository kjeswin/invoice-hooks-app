import { Router } from "express";
import { InvoiceService } from "../bll/InvoiceService";

export const createInvoiceRouter = (service: InvoiceService) => {
  const router = Router();

  router.get("/", async (req, res, next) => {
    try {
      const { status, search, page = "1", pageSize = "10" } = req.query;
      const result = await service.list(
        { status: status as any, search: search as string | undefined },
        { page: Number(page), pageSize: Number(pageSize) }
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      const invoice = await service.getById(req.params.id);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const invoice = await service.create(req.body);
      res.status(201).json(invoice);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", async (req, res, next) => {
    try {
      const invoice = await service.update(req.params.id, req.body);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      await service.delete(req.params.id);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
};
