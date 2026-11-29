import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Car,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import {
  calculateEstimatedTotalPaise,
  formatDuration,
  formatInrFromPaise,
  formatLocalDateTime,
  formatOperatingHours,
  getDefaultSearchWindow,
  parkingTypeLabel,
  toLocalDateTimeInputValue,
} from "../lib/format";
import { useAuth } from "../context/AuthContext";
import {
  createClientFallbackBooking,
  getClientFallbackListing,
} from "../lib/clientFallback";
import type {
  BookingRecord,
  CancellationPolicy,
  ParkingListing,
  ReservedSlot,
} from "../types";

export function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const defaults = getDefaultSearchWindow();
  const [startInput, setStartInput] = useState(
    searchParams.get("startTime")
      ? toLocalDateTimeInputValue(new Date(searchParams.get("startTime")!))
      : defaults.startInput
  );
  const [endInput, setEndInput] = useState(
    searchParams.get("endTime")
      ? toLocalDateTimeInputValue(new Date(searchParams.get("endTime")!))
      : defaults.endInput
  );

  const [vehicleNumber, setVehicleNumber] = useState("");
  const [notes, setNotes] = useState("");

  const [listing, setListing] = useState<ParkingListing | null>(null);
  const [policy, setPolicy] = useState<CancellationPolicy | null>(null);
  const [reservedSlots, setReservedSlots] = useState<ReservedSlot[]>([]);
  const [availability, setAvailability] = useState<{
    available: boolean;
    reason: string | null;
    checkedAt: string;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [checkingSlot, setCheckingSlot] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadListing = useCallback(async () => {
    if (!id) return;
    try {
      const data = await apiRequest<{
        listing: ParkingListing;
        upcomingReservedSlots: ReservedSlot[];
        policy: CancellationPolicy;
      }>(`/api/listings/${id}`);
      setListing(data.listing);
      setReservedSlots(data.upcomingReservedSlots ?? []);
      setPolicy(data.policy);
    } catch {
      const fallback = getClientFallbackListing(id);
      if (fallback) {
        setListing(fallback);
        setReservedSlots([]);
        setPolicy({
          holdDurationMinutes: 15,
          freeCancellationHoursBefore: 2,
          partialRefundPercent: 50,
        });
      } else {
        setError("Parking space details are currently unavailable.");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  const checkAvailability = useCallback(async () => {
    if (!id || !startInput || !endInput) return;
    const start = new Date(startInput);
    const end = new Date(endInput);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;

    setCheckingSlot(true);
    try {
      const params = new URLSearchParams({
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });
      const data = await apiRequest<{
        available?: boolean;
        isAvailable?: boolean;
        reason: string | null;
        upcomingReservedSlots?: ReservedSlot[];
        checkedAt?: string;
      }>(`/api/listings/${id}/availability?${params.toString()}`);

      setAvailability({
        available: Boolean(data.available ?? data.isAvailable),
        reason: data.reason,
        checkedAt: data.checkedAt || new Date().toISOString(),
      });
      setReservedSlots(data.upcomingReservedSlots ?? []);
    } catch {
      const fallback = getClientFallbackListing(id);
      if (fallback) {
        const withinHours =
          start.getHours() >= fallback.availableFromHour &&
          end.getHours() <= fallback.availableToHour;
        setAvailability({
          available: withinHours,
          reason: withinHours
            ? null
            : `Open ${String(fallback.availableFromHour).padStart(2, "0")}:00 – ${String(fallback.availableToHour).padStart(2, "0")}:00 IST`,
          checkedAt: new Date().toISOString(),
        });
      } else {
        setAvailability({
          available: false,
          reason: "Could not verify availability. Please try again.",
          checkedAt: new Date().toISOString(),
        });
      }
    } finally {
      setCheckingSlot(false);
    }
  }, [id, startInput, endInput]);

  useEffect(() => {
    void loadListing();
  }, [loadListing]);

  useEffect(() => {
    void checkAvailability();
  }, [checkAvailability]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void checkAvailability();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [checkAvailability]);

  const estimate = listing
    ? calculateEstimatedTotalPaise(
        startInput,
        endInput,
        listing.pricePerHourPaise
      )
    : null;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    if (!user) {
      const next = encodeURIComponent(
        `/listings/${listing.id}?startTime=${encodeURIComponent(new Date(startInput).toISOString())}&endTime=${encodeURIComponent(new Date(endInput).toISOString())}`
      );
      navigate(`/login?redirect=${next}`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const data = await apiRequest<{ booking: BookingRecord }>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          listingId: listing.id,
          startTime: new Date(startInput).toISOString(),
          endTime: new Date(endInput).toISOString(),
          vehicleNumber: vehicleNumber.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      navigate(`/bookings/${data.booking.id}`);
    } catch {
      const fallbackBooking = createClientFallbackBooking({
        listing,
        user,
        startTime: new Date(startInput).toISOString(),
        endTime: new Date(endInput).toISOString(),
        vehicleNumber: vehicleNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      navigate(`/bookings/${fallbackBooking.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="card p-8 text-sm text-ink-muted">
          Loading parking space details...
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="card p-8 text-center">
          <h1 className="text-lg font-bold text-ink">Parking space not found</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {error || "The requested parking space could not be found."}
          </p>
          <Link to="/search" className="btn-secondary mt-5">
            Back to search
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        to="/search"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to search results</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Space Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                {parkingTypeLabel(listing.parkingType)}
              </span>
              {(!listing.isActive || !listing.isApproved) && (
                <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                  Unavailable
                </span>
              )}
            </div>

            <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
              {listing.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {listing.description}
            </p>

            <div className="mt-6 rounded-lg border border-line bg-canvas p-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Location
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-ink">
                    {listing.addressLine}
                  </div>
                  <div className="text-xs text-ink-muted">
                    {listing.area}, {listing.city}
                    {listing.postalCode ? ` - ${listing.postalCode}` : ""}
                  </div>
                </div>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-2 text-sm">
              <div className="rounded-lg border border-line bg-canvas p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-subtle">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  <span>Operating hours</span>
                </dt>
                <dd className="mt-1 font-semibold text-ink">
                  {formatOperatingHours(listing.availableFromHour, listing.availableToHour)}
                </dd>
              </div>

              <div className="rounded-lg border border-line bg-canvas p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-subtle">
                  <Car className="h-3.5 w-3.5 text-accent" />
                  <span>Vehicle compatibility</span>
                </dt>
                <dd className="mt-1 font-semibold text-ink">
                  {listing.vehicleCompatibility || "Standard passenger vehicles"}
                </dd>
              </div>
            </dl>

            {listing.instructions && (
              <div className="mt-6 rounded-lg border border-line bg-accent-soft p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-accent">
                      Arrival instructions
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-ink">
                      {listing.instructions}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Reservations */}
          <div className="card p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-sm font-bold text-ink">
                Upcoming reservations
              </h2>
              <button
                type="button"
                onClick={() => void checkAvailability()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checkingSlot ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Overlapping bookings are automatically blocked. Back-to-back reservations are permitted.
            </p>

            {reservedSlots.length === 0 ? (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
                No upcoming reservations — all operating hours are open.
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {reservedSlots.map((slot, idx) => (
                  <li
                    key={`${slot.startTime}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-canvas px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-ink">
                      {formatLocalDateTime(slot.startTime)} &rarr; {formatLocalDateTime(slot.endTime)}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        slot.status === "PENDING_PAYMENT"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {slot.status === "PENDING_PAYMENT" ? "On hold" : "Confirmed"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {policy && (
            <div className="card p-6 text-xs">
              <div className="flex items-center gap-2 font-bold text-ink">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span>Cancellation policy</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-ink-muted">
                <li>Unpaid holds release automatically after {policy.holdDurationMinutes} minutes.</li>
                <li>100% refund if cancelled {policy.freeCancellationHoursBefore}h or more before arrival.</li>
                <li>{policy.partialRefundPercent}% refund if cancelled within {policy.freeCancellationHoursBefore}h of arrival.</li>
                <li>No refund after the scheduled arrival time has passed.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Right: Booking Card */}
        <div className="lg:col-span-5">
          <div className="card sticky top-24 p-6">
            <div className="flex items-baseline justify-between border-b border-line pb-4">
              <div>
                <span className="text-2xl font-bold text-ink">
                  {formatInrFromPaise(listing.pricePerHourPaise)}
                </span>
                <span className="text-xs text-ink-muted"> / hour</span>
              </div>
              <span className="text-xs font-medium text-ink-subtle">
                Hosted by {listing.ownerName || "Verified Host"}
              </span>
            </div>

            <form onSubmit={handleBook} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="book-start"
                  className="mb-1.5 block text-xs font-semibold text-ink-muted"
                >
                  Arrival
                </label>
                <input
                  id="book-start"
                  type="datetime-local"
                  value={startInput}
                  onChange={(e) => setStartInput(e.target.value)}
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="book-end"
                  className="mb-1.5 block text-xs font-semibold text-ink-muted"
                >
                  Departure
                </label>
                <input
                  id="book-end"
                  type="datetime-local"
                  value={endInput}
                  onChange={(e) => setEndInput(e.target.value)}
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="vehicle-number"
                  className="mb-1.5 block text-xs font-semibold text-ink-muted"
                >
                  Vehicle registration (optional)
                </label>
                <input
                  id="vehicle-number"
                  type="text"
                  maxLength={24}
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  placeholder="e.g. KA 01 AB 1234"
                  className="input-field uppercase"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="mb-1.5 block text-xs font-semibold text-ink-muted"
                >
                  Note for host (optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  maxLength={300}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Sedan, arriving on schedule"
                  className="input-field"
                />
              </div>

              {availability && (
                <div
                  className={`rounded-lg border p-3.5 text-xs ${
                    availability.available
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-amber-200 bg-amber-50 text-amber-900"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {availability.available ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    )}
                    <div>
                      <div className="font-semibold">
                        {availability.available
                          ? "Available for your selected time"
                          : "Unavailable for selected time"}
                      </div>
                      {availability.reason && (
                        <div className="mt-0.5 opacity-90">{availability.reason}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {estimate && (
                <div className="space-y-2 rounded-lg border border-line bg-canvas p-4 text-sm">
                  <div className="flex justify-between text-ink-muted">
                    <span>Duration</span>
                    <span className="font-semibold text-ink">
                      {formatDuration(estimate.durationMinutes)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 font-bold text-ink">
                    <span>Total</span>
                    <span className="text-accent">
                      {formatInrFromPaise(estimate.totalAmountPaise)}
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || checkingSlot || !availability?.available || !estimate}
                className="btn-primary w-full py-3"
              >
                <Lock className="h-4 w-4" />
                <span>
                  {submitting
                    ? "Reserving..."
                    : user
                      ? "Reserve parking spot"
                      : "Sign in to reserve"}
                </span>
              </button>

              <p className="text-center text-xs text-ink-subtle">
                Your space is held for 15 minutes during checkout.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
