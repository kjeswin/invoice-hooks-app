import { useState } from "react";
import { useInvoices } from "./hooks/useInvoices";
import { InvoiceSummary } from "./components/InvoiceSummary";
import { InvoiceFilters } from "./components/InvoiceFilters";
import { InvoiceTable } from "./components/InvoiceTable";
import { InvoiceForm } from "./components/InvoiceForm";
import type { InvoiceDTO } from "./types/invoice";
import { InvoiceDetailsDrawer } from "./components/InvoiceDetailsDrawer";
import { registerDefaultUiHooks } from "./hooks/hookBus";
import "./styles/index.css";

registerDefaultUiHooks();

function App() {
  const { invoices, filters, summary, loading, error, setStatus, setSearch, setPage, refresh, remove } = useInvoices();
  const [selected, setSelected] = useState<InvoiceDTO | null>(null);

  return (
    <main className="shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Hook-ready sample</p>
          <h1>Invoice workspace</h1>
        </div>
        <button className="refresh" onClick={refresh} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      <InvoiceSummary summary={summary} />
      <div className="grid">
        <section>
          <InvoiceFilters status={filters.status} search={filters.search} onStatusChange={setStatus} onSearchChange={setSearch} />
          {error && <p className="error">{error}</p>}
          <InvoiceTable
            invoices={invoices}
            onSelect={(invoice) => setSelected(invoice)}
            onDelete={(invoice) => remove(invoice.id)}
          />
          <footer className="pagination">
            <button disabled={filters.page <= 1} onClick={() => setPage(filters.page - 1)}>
              Previous
            </button>
            <span>Page {filters.page}</span>
            <button onClick={() => setPage(filters.page + 1)}>Next</button>
          </footer>
        </section>
        <InvoiceForm onSuccess={refresh} />
      </div>

      <InvoiceDetailsDrawer invoice={selected} onClose={() => setSelected(null)} />
    </main>
  );
}

export default App;
