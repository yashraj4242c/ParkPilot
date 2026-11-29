import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5 text-ink">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-teal-500 to-violet-600 text-white">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-base font-extrabold tracking-tight text-ink">
                Park<span className="text-accent">Pilot</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Curated destination parking across India&apos;s busiest neighborhoods. Reserve verified spots ahead of your trip with transparent INR pricing.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 text-sm">
            <div>
              <div className="font-semibold text-ink mb-3">Destinations</div>
              <ul className="space-y-2 text-ink-muted">
                <li><Link to="/search?q=Delhi" className="hover:text-accent">New Delhi</Link></li>
                <li><Link to="/search?q=Mumbai" className="hover:text-accent">Mumbai</Link></li>
                <li><Link to="/search?q=Bengaluru" className="hover:text-accent">Bengaluru</Link></li>
                <li><Link to="/search?q=Gurugram" className="hover:text-accent">Gurugram</Link></li>
              </ul>
            </div>

            <div>
              <div className="font-semibold text-ink mb-3">Platform</div>
              <ul className="space-y-2 text-ink-muted">
                <li><Link to="/search" className="hover:text-accent">Explore Spots</Link></li>
                <li><Link to="/list-your-space" className="hover:text-accent">Host a Space</Link></li>
                <li><Link to="/bookings" className="hover:text-accent">My Trips</Link></li>
                <li><Link to="/policy" className="hover:text-accent">Cancellation Policy</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-line pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <div>
            &copy; {new Date().getFullYear()} ParkPilot. Built for stress-free city arrivals.
          </div>
          <div className="flex items-center gap-2 text-emerald-600 font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Instant confirmation &middot; Zero double-bookings</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
