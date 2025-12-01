import { useInvoiceForm } from "../hooks/useInvoiceForm";

interface Props {
  onSuccess: () => void;
}

export const InvoiceForm = ({ onSuccess }: Props) => {
  const { form, submitting, error, updateField, updateLineItem, addLineItem, removeLineItem, submit } =
    useInvoiceForm(onSuccess);

  return (
    <form
      className="invoice-form"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <header>
        <h2>Create Invoice</h2>
        <p>Add a draft invoice and finalize later.</p>
      </header>

      <label>
        Customer name
        <input value={form.customerName} onChange={(event) => updateField("customerName", event.target.value)} required />
      </label>

      <label>
        Customer email
        <input
          type="email"
          value={form.customerEmail}
          onChange={(event) => updateField("customerEmail", event.target.value)}
          required
        />
      </label>

      <div className="row">
        <label>
          Currency
          <input value={form.currency} onChange={(event) => updateField("currency", event.target.value.toUpperCase())} />
        </label>
        <label>
          Due date
          <input type="date" value={form.dueDate} onChange={(event) => updateField("dueDate", event.target.value)} />
        </label>
      </div>

      <label>
        Notes
        <textarea value={form.notes} onChange={(event) => updateField("notes", event.target.value)} />
      </label>

      <section className="line-items">
        <div className="line-items-header">
          <h3>Line items</h3>
          <button type="button" onClick={addLineItem}>
            + Add item
          </button>
        </div>
        {form.lineItems.map((item, index) => (
          <div key={index} className="line-item">
            <input
              placeholder="Description"
              value={item.description}
              onChange={(event) => updateLineItem(index, "description", event.target.value)}
              required
            />
            <input
              type="number"
              min={1}
              placeholder="Qty"
              value={item.quantity}
              onChange={(event) => updateLineItem(index, "quantity", event.target.value)}
            />
            <input
              type="number"
              min={0}
              step={0.01}
              placeholder="Price"
              value={item.unitPrice}
              onChange={(event) => updateLineItem(index, "unitPrice", event.target.value)}
            />
            {form.lineItems.length > 1 && (
              <button type="button" className="danger" onClick={() => removeLineItem(index)}>
                Remove
              </button>
            )}
          </div>
        ))}
      </section>

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Save draft"}
      </button>
    </form>
  );
};
