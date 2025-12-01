import { useState } from "react";
import { invoiceApi } from "../api/invoiceApi";
import type { InvoiceFormInput } from "../types/invoice";
import { invoiceUiHookBus } from "./hookBus";

const defaultLineItem = () => ({ description: "", quantity: 1, unitPrice: 0 });

const defaultForm: InvoiceFormInput = {
  customerName: "",
  customerEmail: "",
  dueDate: new Date().toISOString().split("T")[0],
  currency: "USD",
  notes: "",
  lineItems: [defaultLineItem()]
};

export const useInvoiceForm = (onSubmitSuccess?: () => void) => {
  const [form, setForm] = useState<InvoiceFormInput>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = (field: keyof InvoiceFormInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateLineItem = (index: number, field: "description" | "quantity" | "unitPrice", value: string) => {
    setForm((prev) => {
      const next = [...prev.lineItems];
      const item = { ...next[index], [field]: field === "description" ? value : Number(value) };
      next[index] = item;
      return { ...prev, lineItems: next };
    });
  };

  const addLineItem = () => setForm((prev) => ({ ...prev, lineItems: [...prev.lineItems, defaultLineItem()] }));
  const removeLineItem = (index: number) =>
    setForm((prev) => ({ ...prev, lineItems: prev.lineItems.filter((_, i) => i !== index) }));

  const reset = () => setForm(defaultForm);

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const normalized = {
        ...form,
        lineItems: form.lineItems.filter((item) => item.description.trim())
      };
      await invoiceUiHookBus.emit("invoice:beforeSubmit", { payload: normalized });
      await invoiceApi.create(normalized);
      await invoiceUiHookBus.emit("invoice:afterSubmit", { payload: normalized });
      reset();
      onSubmitSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save invoice");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    form,
    submitting,
    error,
    updateField,
    updateLineItem,
    addLineItem,
    removeLineItem,
    submit
  };
};
