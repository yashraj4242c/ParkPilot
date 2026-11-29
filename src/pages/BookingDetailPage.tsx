import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Info,
  MapPin,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import {
  cancelClientFallbackBooking,
  confirmClientFallbackBooking,
  getClientFallbackBookingById,
} from "../lib/clientFallback";
import {
  formatInrFromPaise,
  formatLocalDateTime,
  parkingTypeLabel,
} from "../lib/format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "../components/StatusBadge";
import { ConfirmDialog } from "../components/ConfirmDialog";
import type { BookingRecord, CancellationPolicy } from "../types";

export function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [policy, setPolicy] = useState<CancellationPolicy | null>(null);
  const [paymentModeInfo, setPaymentModeInfo] = useState<{
    stripeConfigured: boolean;
    devPaymentMode: boolean;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const cancelReason = "Cancelled by user";
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadBooking = useCallback(async () => {
    if (!id) return;
    if (id.startsWith("local-bk-")) {
      const local = getClientFallbackBookingById(id);
      if (local) {
        setBooking(local);
        setPolicy({
          holdDurationMinutes: 15,
          freeCancellationHoursBefore: 2,
          partialRefundPercent: 50,
        });
        setPaymentModeInfo({ stripeConfigured: false, devPaymentMode: true });
      } else {
        setError("Booking not found.");
      }
      setLoading(false);
      return;
    }
    try {
      const [bookingData, payConfig] = await Promise.all([
        apiRequest<{
          booking: BookingRecord;
          policy: CancellationPolicy;
        }>(`/api/bookings/${id}`),
        apiRequest<{
          stripeConfigured: boolean;
          devPaymentMode: boolean;
        }>("/api/payments/config"),
      ]);
      setBooking(bookingData.booking);
      setPolicy(bookingData.policy);
      setPaymentModeInfo(payConfig);
    } catch (err) {
      const local = getClientFallbackBookingById(id);
      if (local) {
        setBooking(local);
        setPolicy({
          holdDurationMinutes: 15,
          freeCancellationHoursBefore: 2,
          partialRefundPercent: 50,
        });
        setPaymentModeInfo({ stripeConfigured: false, devPaymentMode: true });
      } else {
        setError(err instanceof Error ? err.message : "Failed to load booking.");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  useEffect(() => {
    const checkoutState = searchParams.get("checkout");
    const sessionId = searchParams.get("session_id");
    if (!id) return;

    if (checkoutState === "cancelled") {
      setMessage("Checkout was cancelled. Your hold remains active until it expires.");
      return;
    }

    if (checkoutState === "success" && sessionId) {
      void (async () => {
        try {
          const res = await apiRequest<{
            status: string;
            booking: BookingRecord;
          }>("/api/payments/verify-session", {
            method: "POST",
            body: JSON.stringify({ bookingId: id, sessionId }),
          });
          setBooking(res.booking);
          setMessage("Payment verified. Your booking is confirmed.");
          setSearchParams({}, { replace: true });
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not verify payment session."
          );
        }
      })();
    }
  }, [id, searchParams, setSearchParams]);

  useEffect(() => {
    if (booking?.status !== "PENDING_PAYMENT") return;
    const tick = window.setInterval(() => setNowMs(Date.now()), 1000);
    const poll = window.setInterval(() => void loadBooking(), 6000);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(poll);
    };
  }, [booking?.status, loadBooking]);

  const handleCheckout = async () => {
    if (!booking) return;
    setPaying(true);
    setError(null);
    setMessage(null);
    if (booking.id.startsWith("local-bk-")) {
      const updated = confirmClientFallbackBooking(booking.id);
      if (updated) {
        setBooking(updated);
        setMessage("Booking confirmed.");
      }
      setPaying(false);
      return;
    }
    try {
      const res = await apiRequest<{
        mode: "stripe" | "dev_test" | "already_confirmed";
        checkoutUrl?: string;
      }>("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking.id }),
      });

      if (res.mode === "stripe" && res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }

      if (res.mode === "already_confirmed") {
        await loadBooking();
        return;
      }

      if (res.mode === "dev_test") {
        const confirmed = await apiRequest<{ booking: BookingRecord }>(
          "/api/payments/dev-confirm",
          {
            method: "POST",
            body: JSON.stringify({ bookingId: booking.id }),
          }
        );
        setBooking(confirmed.booking);
        setMessage("Booking confirmed via test payment.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Payment processing failed."
      );
      await loadBooking();
    } finally {
      setPaying(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!booking) return;
    setCancelling(true);
    setError(null);
    setMessage(null);
    if (booking.id.startsWith("local-bk-")) {
      const updated = cancelClientFallbackBooking(
        booking.id,
        cancelReason.trim() || undefined
      );
      if (updated) {
        setBooking(updated);
        setConfirmCancelOpen(false);
        setMessage(
          updated.refundAmountPaise && updated.refundAmountPaise > 0
            ? `Reservation cancelled. Refund of ${formatInrFromPaise(updated.refundAmountPaise)} confirmed.`
            : "Reservation cancelled."
        );
      }
      setCancelling(false);
      return;
    }
    try {
      const res = await apiRequest<{
        booking: BookingRecord;
        refundConfirmed: boolean;
        refundPendingConfirmation: boolean;
        eligibleRefundPaise: number;
      }>(`/api/bookings/${booking.id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason: cancelReason.trim() || undefined }),
      });

      setBooking(res.booking);
      setConfirmCancelOpen(false);
      if (res.refundConfirmed && res.eligibleRefundPaise > 0) {
        setMessage(
          `Reservation cancelled. Refund of ${formatInrFromPaise(res.eligibleRefundPaise)} confirmed.`
        );
      } else if (res.refundPendingConfirmation) {
        setMessage("Reservation cancelled. Refund submitted.");
      } else {
        setMessage("Reservation cancelled.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to cancel booking."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="card p-8 text-sm text-ink-muted">
          Loading reservation details...
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="card p-8 text-center">
          <h1 className="text-lg font-bold text-ink">Reservation not found</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {error || "This booking could not be located."}
          </p>
          <Link to="/bookings" className="btn-secondary mt-5">
            Back to My Trips
          </Link>
        </div>
      </div>
    );
  }

  const holdRemainingSeconds = booking.holdExpiresAt
    ? Math.max(
        0,
        Math.floor((new Date(booking.holdExpiresAt).getTime() - nowMs) / 1000)
      )
    : 0;
  const holdMins = Math.floor(holdRemainingSeconds / 60);
  const holdSecs = holdRemainingSeconds % 60;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/bookings"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to My Trips</span>
      </Link>

      <div className="card mt-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              Booking Reference
            </p>
            <h1 className="mt-1 font-mono text-2xl font-bold tracking-tight text-ink">
              {booking.reference}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            {booking.payment && (
              <PaymentStatusBadge status={booking.payment.status} />
            )}
          </div>
        </div>

        {message && (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Active Hold Box */}
        {booking.status === "PENDING_PAYMENT" && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <Clock className="h-4 w-4 text-amber-700" />
                <span>Reservation hold active</span>
              </div>
              <span className="rounded bg-white px-2.5 py-1 font-mono text-sm font-bold text-amber-900 border border-amber-200">
                {String(holdMins).padStart(2, "0")}:{String(holdSecs).padStart(2, "0")}
              </span>
            </div>
            <p className="mt-3 text-sm text-amber-900 leading-relaxed">
              This space is temporarily held for you. Complete payment before the timer expires to confirm your reservation.
            </p>

            {paymentModeInfo &&
              !paymentModeInfo.stripeConfigured &&
              paymentModeInfo.devPaymentMode && (
                <div className="mt-3 rounded border border-amber-200 bg-white p-3 text-xs text-ink-muted">
                  Test payment mode active — no real card charge will be made.
                </div>
              )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCheckout}
                disabled={paying || holdRemainingSeconds === 0}
                className="btn-primary py-2.5 px-5"
              >
                <CreditCard className="h-4 w-4" />
                <span>
                  {paying
                    ? "Processing..."
                    : paymentModeInfo?.stripeConfigured
                      ? `Pay ${formatInrFromPaise(booking.totalAmountPaise)} with Stripe`
                      : `Confirm booking (${formatInrFromPaise(booking.totalAmountPaise)})`}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Space and Time Summary */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-line bg-canvas p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Parking Location
            </div>
            <p className="mt-1.5 text-base font-bold text-ink">
              {booking.listing.title}
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-muted">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                {booking.listing.addressLine ? `${booking.listing.addressLine}, ` : ""}
                {booking.listing.area}, {booking.listing.city}
              </span>
            </p>
            {booking.listing.parkingType && (
              <p className="mt-2 text-xs text-ink-subtle">
                {parkingTypeLabel(booking.listing.parkingType)}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-line bg-canvas p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Schedule &amp; Vehicle
            </div>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-ink-muted">Arrival:</dt>
                <dd className="font-semibold text-ink">
                  {formatLocalDateTime(booking.startTime)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-muted">Departure:</dt>
                <dd className="font-semibold text-ink">
                  {formatLocalDateTime(booking.endTime)}
                </dd>
              </div>
              {booking.vehicleNumber && (
                <div className="flex justify-between gap-2 border-t border-line pt-2">
                  <dt className="text-ink-muted">Vehicle:</dt>
                  <dd className="font-semibold uppercase text-ink">
                    {booking.vehicleNumber}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="mt-6 rounded-lg border border-line bg-canvas p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-ink-muted">Total amount</span>
            <span className="text-xl font-bold text-ink">
              {formatInrFromPaise(booking.totalAmountPaise)}
            </span>
          </div>
          {booking.payment && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-xs text-ink-subtle">
              <span>
                Method: {booking.payment.provider === "DEV_TEST" ? "Test gateway" : "Stripe checkout"}
              </span>
              {booking.payment.refundedAmountPaise > 0 && (
                <span className="font-semibold text-accent">
                  Refunded: {formatInrFromPaise(booking.payment.refundedAmountPaise)}
                </span>
              )}
            </div>
          )}
        </div>

        {booking.status === "CONFIRMED" && booking.listing.instructions && (
          <div className="mt-6 rounded-lg border border-line bg-accent-soft p-4">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-accent">
                  Arrival instructions
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  {booking.listing.instructions}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Cancellation Section */}
        {booking.cancellationPreview?.eligible && (
          <div className="mt-6 border-t border-line pt-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  Cancel reservation
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  {booking.status === "PENDING_PAYMENT"
                    ? "Cancelling releases this hold immediately with no charge."
                    : booking.cancellationPreview.refundAmountPaise > 0
                      ? `Eligible for a ${formatInrFromPaise(booking.cancellationPreview.refundAmountPaise)} refund.`
                      : "Eligible for cancellation with no refund."}
                  {policy ? ` (100% refund up to ${policy.freeCancellationHoursBefore}h before arrival)` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(true)}
                className="btn-danger shrink-0"
              >
                Cancel booking
              </button>
            </div>
          </div>
        )}

        {booking.status === "CANCELLED" && (
          <div className="mt-6 rounded-lg border border-line bg-canvas p-4 text-xs text-ink-muted">
            Cancelled on {booking.cancelledAt ? formatLocalDateTime(booking.cancelledAt) : "record"}
            {booking.cancellationReason ? ` · Reason: ${booking.cancellationReason}` : ""}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Cancel this reservation?"
        description={
          booking.status === "CONFIRMED" && (booking.cancellationPreview?.refundAmountPaise ?? 0) > 0
            ? `Cancel booking ${booking.reference} and issue a refund of ${formatInrFromPaise(booking.cancellationPreview!.refundAmountPaise)}?`
            : `Cancel booking ${booking.reference} and release the parking space?`
        }
        confirmLabel="Yes, cancel booking"
        busy={cancelling}
        onConfirm={() => void handleCancelBooking()}
        onClose={() => setConfirmCancelOpen(false)}
      />
    </div>
  );
}
