import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Compass,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  Shield,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 text-sm font-medium transition-colors py-2 px-3 rounded-lg ${
      isActive
        ? "text-accent bg-accent-soft font-semibold"
        : "text-ink-muted hover:text-ink hover:bg-canvas-subtle"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand identity */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-teal-500 to-violet-600 text-white shadow-glow transition-transform group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-extrabold tracking-tight text-ink">
              Park<span className="text-accent">Pilot</span>
            </span>
            <span className="text-[11px] font-medium text-ink-subtle leading-none">
              City Arrival &amp; Parking
            </span>
          </div>
        </Link>

        {/* Center navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/search" className={navLinkClass}>
            <MapPin className="h-4 w-4" />
            Explore Destinations
          </NavLink>
          {(!user || user.role === "DRIVER") && (
            <NavLink to="/list-your-space" className={navLinkClass}>
              <PlusCircle className="h-4 w-4" />
              List Your Space
            </NavLink>
          )}
          {user && (
            <NavLink to="/bookings" className={navLinkClass}>
              My Trips
            </NavLink>
          )}
          {user && (user.role === "OWNER" || user.role === "ADMIN") && (
            <NavLink to="/owner" className={navLinkClass}>
              Host Console
            </NavLink>
          )}
          {user && user.role === "ADMIN" && (
            <NavLink to="/admin" className={navLinkClass}>
              <Shield className="h-4 w-4 text-accent" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Right side auth status */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full border border-line bg-canvas-card px-3.5 py-1.5 text-sm font-medium text-ink transition-colors hover:border-accent/40"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <UserIcon className="h-4 w-4 text-ink-muted" />
                <span>{user.name.split(" ")[0]}</span>
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-red-50 hover:text-red-600"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-ink-muted transition-colors hover:bg-canvas-subtle hover:text-ink"
              >
                Sign In
              </Link>
              <Link to="/signup" className="btn-primary py-2 px-4 text-sm">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-line p-2 text-ink-muted md:hidden hover:bg-canvas-subtle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-white/95 px-4 py-4 md:hidden backdrop-blur-lg">
          <div className="flex flex-col gap-2 text-sm font-medium">
            <Link
              to="/search"
              className="rounded-lg px-3 py-2 text-ink hover:bg-canvas-subtle hover:text-accent"
              onClick={() => setMobileOpen(false)}
            >
              Explore Destinations
            </Link>
            {(!user || user.role === "DRIVER") && (
              <Link
                to="/list-your-space"
                className="rounded-lg px-3 py-2 text-ink hover:bg-canvas-subtle hover:text-accent"
                onClick={() => setMobileOpen(false)}
              >
                List Your Space
              </Link>
            )}
            {user && (
              <Link
                to="/bookings"
                className="rounded-lg px-3 py-2 text-ink hover:bg-canvas-subtle hover:text-accent"
                onClick={() => setMobileOpen(false)}
              >
                My Trips
              </Link>
            )}
            {user && (user.role === "OWNER" || user.role === "ADMIN") && (
              <Link
                to="/owner"
                className="rounded-lg px-3 py-2 text-ink hover:bg-canvas-subtle hover:text-accent"
                onClick={() => setMobileOpen(false)}
              >
                Host Console
              </Link>
            )}
            {user && user.role === "ADMIN" && (
              <Link
                to="/admin"
                className="rounded-lg px-3 py-2 text-accent hover:bg-canvas-subtle"
                onClick={() => setMobileOpen(false)}
              >
                Admin Console
              </Link>
            )}

            <div className="mt-3 border-t border-line pt-3">
              {user ? (
                <div className="flex items-center justify-between px-2">
                  <Link
                    to="/profile"
                    className="text-sm text-ink-muted"
                    onClick={() => setMobileOpen(false)}
                  >
                    {user.name} ({user.role})
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-sm font-semibold text-red-600"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    className="btn-secondary flex-1 py-2 text-center"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="btn-primary flex-1 py-2 text-center"
                    onClick={() => setMobileOpen(false)}
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
