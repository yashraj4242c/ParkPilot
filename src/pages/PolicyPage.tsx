import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export function PolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        to="/search"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to parking search</span>
      </Link>

      <div className="card mt-5 p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Booking Guidelines
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-medium tracking-tight text-ink">
          Booking &amp; Cancellation Policy
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Clear rules for reservation holds, overlap protection, and cancellation refunds.
        </p>

        <div className="mt-8 space-y-6">
          <section className="rounded-lg border border-line bg-canvas p-5">
            <h2 className="text-sm font-bold text-ink">
              1. 15-Minute Reservation Hold
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              When you start a booking, your selected time window is held exclusively for 15 minutes while you complete payment. If payment is not completed in time, the hold expires automatically and the space becomes available again.
            </p>
          </section>

          <section className="rounded-lg border border-line bg-canvas p-5">
            <h2 className="text-sm font-bold text-ink">
              2. Overlap Protection
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Two active reservations cannot occupy the same parking space for any overlapping time. Adjacent bookings—where one driver leaves at the exact time the next arrives—are supported.
            </p>
          </section>

          <section className="rounded-lg border border-line bg-canvas p-5">
            <h2 className="text-sm font-bold text-ink">
              3. Cancellation &amp; Refund Schedule
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
              <li>
                <span className="font-semibold text-ink">2 hours or more before arrival:</span>{" "}
                100% refund of the total amount paid.
              </li>
              <li>
                <span className="font-semibold text-ink">Within 2 hours of arrival:</span>{" "}
                50% refund of the total amount paid.
              </li>
              <li>
                <span className="font-semibold text-ink">After scheduled arrival time:</span>{" "}
                No refund, as the space was held exclusively for your booking.
              </li>
              <li>
                <span className="font-semibold text-ink">Unpaid holds:</span>{" "}
                Can be released immediately with no charge.
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <Link to="/search" className="btn-primary py-2.5 px-5">
            Browse available spaces
          </Link>
        </div>
      </div>
    </div>
  );
}
