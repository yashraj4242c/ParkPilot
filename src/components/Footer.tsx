import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-10 sm:flex-row sm:items-start">
          <div className="max-w-xs">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-white font-display text-base font-semibold">
                P
              </div>
              <span className="text-base font-bold tracking-tight text-ink">
                ParkPilot
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Pre-booked urban parking across major Indian neighborhoods. Transparent hourly pricing and guaranteed slot availability.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 text-sm">
            <div>
              <div className="font-semibold text-ink mb-3">Destinations</div>
              <ul className="space-y-2 text-ink-muted">
                <li><Link to="/search?q=Delhi" className="hover:text-ink">New Delhi</Link></li>
                <li><Link to="/search?q=Mumbai" className="hover:text-ink">Mumbai</Link></li>
                <li><Link to="/search?q=Bengaluru" className="hover:text-ink">Bengaluru</Link></li>
                <li><Link to="/search?q=Cyber" className="hover:text-ink">DLF CyberHub</Link></li>
              </ul>
            </div>

            <div>
              <div className="font-semibold text-ink mb-3">Company</div>
              <ul className="space-y-2 text-ink-muted">
                <li><Link to="/search" className="hover:text-ink">Explore parking</Link></li>
                <li><Link to="/list-your-space" className="hover:text-ink">List your space</Link></li>
                <li><Link to="/bookings" className="hover:text-ink">My trips</Link></li>
                <li><Link to="/policy" className="hover:text-ink">Cancellation policy</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <div>&copy; {new Date().getFullYear()} ParkPilot. All rights reserved.</div>
          <div>All rates in INR &middot; Operating hours in IST</div>
        </div>
      </div>
    </footer>
  );
}
