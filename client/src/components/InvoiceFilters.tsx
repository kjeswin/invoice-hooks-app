interface Props {
  status?: string;
  search?: string;
  onStatusChange: (status?: string) => void;
  onSearchChange: (term: string) => void;
}

const statuses = [
  { value: undefined, label: "All" },
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "void", label: "Void" }
];

export const InvoiceFilters = ({ status, search, onStatusChange, onSearchChange }: Props) => (
  <section className="filters">
    <div className="filter-group">
      <label>Status</label>
      <select value={status ?? ""} onChange={(event) => onStatusChange(event.target.value || undefined)}>
        {statuses.map((option) => (
          <option key={option.label} value={option.value ?? ""}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
    <div className="filter-group">
      <label>Search</label>
      <input
        type="search"
        value={search ?? ""}
        placeholder="Customer, email, or ID"
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </div>
  </section>
);
