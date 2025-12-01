interface Props {
  summary: Record<string, number>;
}

const titles: Record<string, string> = {
  draft: "Draft",
  pending: "Pending",
  paid: "Paid",
  overdue: "Overdue",
  void: "Void"
};

export const InvoiceSummary = ({ summary }: Props) => {
  const keys = Object.keys(titles);
  return (
    <section className="summary-grid">
      {keys.map((key) => (
        <article key={key} className="summary-card">
          <p className="summary-label">{titles[key]}</p>
          <p className="summary-value">{summary[key] ?? 0}</p>
        </article>
      ))}
    </section>
  );
};
