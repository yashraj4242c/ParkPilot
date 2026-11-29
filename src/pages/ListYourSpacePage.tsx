import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, Lock, Sliders } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function ListYourSpacePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="card p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          For Parking Hosts
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Earn from your unused driveway, garage, or commercial bay
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Publish your parking space on ParkPilot with your own hourly rate and operating schedule. Every reservation is protected against overlapping bookings.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-canvas p-5">
            <Sliders className="h-5 w-5 text-accent" />
            <h2 className="mt-3 text-sm font-bold text-ink">
              Flexible pricing &amp; hours
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Set hourly rates in INR, choose daily opening and closing hours in IST, and pause your listing anytime.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-canvas p-5">
            <Lock className="h-5 w-5 text-accent" />
            <h2 className="mt-3 text-sm font-bold text-ink">
              No double-bookings
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Database-level exclusion rules prevent two drivers from reserving the same space for overlapping times.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-canvas p-5">
            <CalendarCheck className="h-5 w-5 text-accent" />
            <h2 className="mt-3 text-sm font-bold text-ink">
              Clear arrival tracking
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              View upcoming bookings, vehicle registration numbers, and payment status from your Host Console.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-line pt-6">
          {user && (user.role === "OWNER" || user.role === "ADMIN") ? (
            <Link to="/owner" className="btn-primary py-3 px-5">
              <span>Open Host Console</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link to="/signup?role=OWNER" className="btn-primary py-3 px-5">
                <span>Create host account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!user && (
                <Link to="/login" className="btn-secondary py-3 px-5">
                  Sign in to existing account
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
