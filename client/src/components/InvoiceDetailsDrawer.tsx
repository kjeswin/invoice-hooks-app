import type { InvoiceDTO } from "../types/invoice";
import { StatusBadge } from "./StatusBadge";

interface Props {
  invoice: InvoiceDTO | null;
  onClose: () => void;
}

export const InvoiceDetailsDrawer = ({ invoice, onClose }: Props) => {
  if (!invoice) return null;

  return (
    <div className="drawer" onClick={onClose}>
      <div className="drawer-content" onClick={(event) => event.stopPropagation()}>
        <header>
          <h3>{invoice.customerName}</h3>
          <button onClick={onClose}>Close</button>
        </header>
        <p>{invoice.customerEmail}</p>
        <StatusBadge status={invoice.status} />
        <p>
          Due {new Date(invoice.dueDate).toLocaleDateString()} · Total {invoice.currency} {invoice.total.toFixed(2)}
        </p>
        <section>
          <h4>Line items</h4>
          <ul>
            {invoice.lineItems.map((item) => {
              const total = item.total ?? item.quantity * item.unitPrice;
              return (
                <li key={item.id ?? item.description}>
                  <span>
                    {item.description} – {item.quantity} × {item.unitPrice}
                  </span>
                  <strong>{total.toFixed(2)}</strong>
                </li>
              );
            })}
          </ul>
        </section>
        {invoice.notes && (
          <section>
            <h4>Notes</h4>
            <p>{invoice.notes}</p>
          </section>
        )}
      </div>
    </div>
  );
};
