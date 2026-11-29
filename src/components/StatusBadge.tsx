import type { BookingStatus, PaymentStatus } from "../types";
import { bookingStatusLabel, paymentStatusLabel } from "../lib/format";

const bookingStyles: Record<BookingStatus, string> = {
  CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  PENDING_PAYMENT: "border-amber-200 bg-amber-50 text-amber-800",
  CANCELLED: "border-stone-200 bg-stone-100 text-stone-600",
  EXPIRED: "border-stone-200 bg-stone-100 text-stone-500",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold ${bookingStyles[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "CONFIRMED"
            ? "bg-emerald-600"
            : status === "PENDING_PAYMENT"
              ? "bg-amber-600"
              : "bg-stone-400"
        }`}
      />
      {bookingStatusLabel(status)}
    </span>
  );
}

const paymentStyles: Record<PaymentStatus, string> = {
  SUCCEEDED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  FAILED: "border-red-200 bg-red-50 text-red-700",
  CANCELLED: "border-stone-200 bg-stone-100 text-stone-600",
  REFUNDED: "border-sky-200 bg-sky-50 text-sky-800",
  PARTIALLY_REFUNDED: "border-sky-200 bg-sky-50 text-sky-800",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold ${paymentStyles[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "SUCCEEDED"
            ? "bg-emerald-600"
            : status === "PENDING"
              ? "bg-amber-600"
              : status === "REFUNDED" || status === "PARTIALLY_REFUNDED"
                ? "bg-sky-600"
                : "bg-red-600"
        }`}
      />
      {paymentStatusLabel(status)}
    </span>
  );
}
