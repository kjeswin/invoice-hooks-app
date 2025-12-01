import type { InvoiceDTO } from "../types/invoice";
import { StatusBadge } from "./StatusBadge";

interface Props {
  invoices: InvoiceDTO[];
  onSelect: (invoice: InvoiceDTO) => void;
  onDelete: (invoice: InvoiceDTO) => void;
}

export const InvoiceTable = ({ invoices, onSelect, onDelete }: Props) => (
  <div className="table-wrapper">
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Customer</th>
          <th>Total</th>
          <th>Status</th>
          <th>Due Date</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {invoices.map((invoice) => (
          <tr key={invoice.id}>
            <td>{invoice.id.slice(0, 8)}...</td>
            <td>
              <div className="customer">
                <strong>{invoice.customerName}</strong>
                <span>{invoice.customerEmail}</span>
              </div>
            </td>
            <td>
              {invoice.currency} {invoice.total.toFixed(2)}
            </td>
            <td>
              <StatusBadge status={invoice.status} />
            </td>
            <td>{new Date(invoice.dueDate).toLocaleDateString()}</td>
            <td className="actions">
              <button onClick={() => onSelect(invoice)}>View</button>
              <button className="danger" onClick={() => onDelete(invoice)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
