import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, Menu, Shield, User as UserIcon, X } from "lucide-react";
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
    `text-sm font-medium transition-colors py-1.5 px-2.5 rounded-md ${
      isActive
        ? "text-accent bg-accent-soft font-semibold"
        : "text-ink-muted hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white font-display text-lg font-semibold tracking-tight">
            P
          </div>
          <span className="text-lg font-bold tracking-tight text-ink">
            ParkPilot
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/search" className={navLinkClass}>
            Explore Destinations
          </NavLink>
          {(!user || user.role === "DRIVER") && (
            <NavLink to="/list-your-space" className={navLinkClass}>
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
              <span className="inline-flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-accent" />
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-md border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-line-strong"
              >
                <UserIcon className="h-3.5 w-3.5 text-ink-muted" />
                <span>{user.name.split(" ")[0]}</span>
                <span className="rounded bg-canvas-subtle px-1.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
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
                className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
              >
                Sign in
              </Link>
              <Link to="/signup" className="btn-primary py-2 px-4 text-sm">
                Create account
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md border border-line bg-white p-2 text-ink-muted md:hidden hover:text-ink"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line bg-white px-4 py-4 md:hidden"
          >
          <div className="flex flex-col gap-1 text-sm font-medium">
            <Link
              to="/search"
              className="rounded-md px-3 py-2 text-ink hover:bg-canvas"
              onClick={() => setMobileOpen(false)}
            >
              Explore Destinations
            </Link>
            {(!user || user.role === "DRIVER") && (
              <Link
                to="/list-your-space"
                className="rounded-md px-3 py-2 text-ink hover:bg-canvas"
                onClick={() => setMobileOpen(false)}
              >
                List Your Space
              </Link>
            )}
            {user && (
              <Link
                to="/bookings"
                className="rounded-md px-3 py-2 text-ink hover:bg-canvas"
                onClick={() => setMobileOpen(false)}
              >
                My Trips
              </Link>
            )}
            {user && (user.role === "OWNER" || user.role === "ADMIN") && (
              <Link
                to="/owner"
                className="rounded-md px-3 py-2 text-ink hover:bg-canvas"
                onClick={() => setMobileOpen(false)}
              >
                Host Console
              </Link>
            )}
            {user && user.role === "ADMIN" && (
              <Link
                to="/admin"
                className="rounded-md px-3 py-2 text-accent hover:bg-canvas"
                onClick={() => setMobileOpen(false)}
              >
                Admin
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
                    className="text-sm font-semibold text-red-700"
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
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    className="btn-primary flex-1 py-2 text-center"
                    onClick={() => setMobileOpen(false)}
                  >
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
