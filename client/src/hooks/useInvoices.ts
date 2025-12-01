import { useCallback, useEffect, useMemo, useState } from "react";
import { invoiceApi } from "../api/invoiceApi";
import type { InvoiceDTO, PaginatedInvoices } from "../types/invoice";
import { invoiceUiHookBus } from "./hookBus";

interface FilterState {
  status?: string;
  search?: string;
  page: number;
  pageSize: number;
}

const initialFilters: FilterState = {
  page: 1,
  pageSize: 10
};

export const useInvoices = () => {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [data, setData] = useState<PaginatedInvoices | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await invoiceApi.list(filters);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const setStatus = (status?: string) => setFilters((prev) => ({ ...prev, status, page: 1 }));
  const setSearch = (search: string) => setFilters((prev) => ({ ...prev, search, page: 1 }));
  const setPage = (page: number) => setFilters((prev) => ({ ...prev, page }));
  const refresh = () => fetchInvoices();

  const remove = async (id: string) => {
    await invoiceApi.remove(id);
    await invoiceUiHookBus.emit("invoice:afterDelete", { invoiceId: id });
    refresh();
  };

  const summary = useMemo(() => {
    const items = data?.items ?? [];
    return items.reduce<Record<string, number>>((acc, invoice) => {
      acc[invoice.status] = (acc[invoice.status] ?? 0) + 1;
      return acc;
    }, {});
  }, [data]);

  return {
    data,
    invoices: data?.items ?? ([] as InvoiceDTO[]),
    filters,
    loading,
    error,
    summary,
    setStatus,
    setSearch,
    setPage,
    refresh,
    remove
  };
};
