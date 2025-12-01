import type { InvoiceStatus } from "../types/invoice";

const variants: Record<InvoiceStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-gray-100 text-gray-700" },
  pending: { label: "Pending", className: "bg-amber-100 text-amber-700" },
  paid: { label: "Paid", className: "bg-emerald-100 text-emerald-700" },
  overdue: { label: "Overdue", className: "bg-rose-100 text-rose-700" },
  void: { label: "Void", className: "bg-slate-100 text-slate-600" }
};

export const StatusBadge = ({ status }: { status: InvoiceStatus }) => {
  const variant = variants[status];
  return <span className={`status-badge ${variant.className}`}>{variant.label}</span>;
};
