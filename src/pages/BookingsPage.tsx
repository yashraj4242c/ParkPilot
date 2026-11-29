import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Calendar, MapPin, RefreshCw } from "lucide-react";
import { apiRequest } from "../lib/api";
import { getClientFallbackBookings } from "../lib/clientFallback";
import { formatInrFromPaise, formatLocalDateTime } from "../lib/format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "../components/StatusBadge";
import type { BookingRecord } from "../types";

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const loadBookings = useCallback(async () => {
    try {
      const data = await apiRequest<{ bookings: BookingRecord[] }>(
        "/api/bookings/my"
      );
      const localFallback = getClientFallbackBookings();
      setBookings(
        data.bookings.length > 0 || localFallback.length === 0
          ? data.bookings
          : localFallback
      );
      setError(null);
    } catch {
      setBookings(getClientFallbackBookings());
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const now = Date.now();
  const upcoming = bookings.filter(
    (b) =>
      (b.status === "CONFIRMED" || b.status === "PENDING_PAYMENT") &&
      new Date(b.endTime).getTime() > now
  );
  const past = bookings.filter(
    (b) =>
      b.status === "CANCELLED" ||
      b.status === "EXPIRED" ||
      new Date(b.endTime).getTime() <= now
  );

  const visible = tab === "upcoming" ? upcoming : past;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            Reservations
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink">
            My trips
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            View upcoming parking reservations, entry instructions, and refund status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void loadBookings()}
            className="btn-secondary py-2 px-3.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5 text-accent" />
            <span>Refresh</span>
          </button>
          <Link to="/search" className="btn-primary py-2 px-4 text-xs">
            Book parking
          </Link>
        </div>
      </div>

      <div className="mt-6 flex gap-6 border-b border-line text-sm">
        <button
          type="button"
          onClick={() => setTab("upcoming")}
          className={`relative pb-3 font-semibold transition-colors ${
            tab === "upcoming"
              ? "text-accent"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Upcoming ({upcoming.length})
          {tab === "upcoming" && (
            <motion.span
              layoutId="bookings-tab-underline"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
            />
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab("past")}
          className={`relative pb-3 font-semibold transition-colors ${
            tab === "past"
              ? "text-accent"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Past &amp; cancelled ({past.length})
          {tab === "past" && (
            <motion.span
              layoutId="bookings-tab-underline"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
            />
          )}
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card mt-6 p-8 text-sm text-ink-muted">
          Loading your reservations...
        </div>
      ) : visible.length === 0 ? (
        <div className="card mt-6 p-12 text-center">
          <Calendar className="mx-auto h-8 w-8 text-ink-subtle" />
          <p className="mt-3 text-base font-bold text-ink">
            {tab === "upcoming" ? "No upcoming reservations" : "No past reservations"}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {tab === "upcoming"
              ? "Search for a parking space to reserve your next trip."
              : "Completed and cancelled bookings will appear here."}
          </p>
          {tab === "upcoming" && (
            <Link to="/search" className="btn-primary mt-5">
              Find parking
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visible.map((booking, idx) => (
            <motion.article
              key={booking.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -2 }}
              className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {booking.reference}
                  </span>
                  <BookingStatusBadge status={booking.status} />
                  {booking.payment && (
                    <PaymentStatusBadge status={booking.payment.status} />
                  )}
                </div>

                <h2 className="mt-2 text-base font-bold text-ink">
                  {booking.listing.title}
                </h2>

                <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
                  <span>
                    {booking.listing.area}, {booking.listing.city}
                  </span>
                </p>

                <p className="mt-1 text-xs text-ink-subtle">
                  {formatLocalDateTime(booking.startTime)} &rarr; {formatLocalDateTime(booking.endTime)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="text-lg font-bold text-ink">
                  {formatInrFromPaise(booking.totalAmountPaise)}
                </div>
                <Link
                  to={`/bookings/${booking.id}`}
                  className={
                    booking.status === "PENDING_PAYMENT"
                      ? "btn-primary py-2 px-4 text-xs"
                      : "btn-secondary py-2 px-4 text-xs"
                  }
                >
                  {booking.status === "PENDING_PAYMENT"
                    ? "Complete payment"
                    : "View details"}
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
