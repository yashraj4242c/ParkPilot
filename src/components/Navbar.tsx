import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, Menu, Shield, User as UserIcon, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/");
  };

  const navItems: Array<{ to: string; label: string; icon?: boolean }> = [
    { to: "/search", label: "Explore Destinations" },
    ...(!user || user.role === "DRIVER"
      ? [{ to: "/list-your-space", label: "List Your Space" }]
      : []),
    ...(user ? [{ to: "/bookings", label: "My Trips" }] : []),
    ...(user && (user.role === "OWNER" || user.role === "ADMIN")
      ? [{ to: "/owner", label: "Host Console" }]
      : []),
    ...(user && user.role === "ADMIN"
      ? [{ to: "/admin", label: "Admin", icon: true }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <motion.div
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-white font-display text-lg font-semibold tracking-tight"
          >
            P
          </motion.div>
          <span className="text-lg font-bold tracking-tight text-ink">
            ParkPilot
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to !== "/" && location.pathname.startsWith(`${item.to}/`));
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-accent font-semibold"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-accent-soft -z-10"
                  />
                )}
                <span className="inline-flex items-center gap-1">
                  {item.icon && <Shield className="h-3.5 w-3.5 text-accent" />}
                  {item.label}
                </span>
              </NavLink>
            );
          })}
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
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link to="/signup" className="btn-primary py-2 px-4 text-sm">
                  Create account
                </Link>
              </motion.div>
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
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-md px-3 py-2 text-ink hover:bg-canvas"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}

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
