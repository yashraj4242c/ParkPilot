import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole =
    searchParams.get("role") === "OWNER" ? "OWNER" : "DRIVER";
  const redirect = searchParams.get("redirect");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"DRIVER" | "OWNER">(initialRole);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const user = await signup({
        name,
        email,
        phone: phone.trim() || undefined,
        password,
        role,
      });

      if (redirect && redirect.startsWith("/")) {
        navigate(redirect, { replace: true });
      } else if (user.role === "OWNER") {
        navigate("/owner", { replace: true });
      } else {
        navigate("/search", { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create account."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Get Started
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink">
          Create your ParkPilot account
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Choose whether you&apos;re booking parking or listing a space.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <span className="mb-2 block text-xs font-semibold text-ink-muted">
              Account type
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("DRIVER")}
                className={`rounded-md border p-3 text-left transition-colors ${
                  role === "DRIVER"
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-line bg-white text-ink-muted hover:border-line-strong"
                }`}
              >
                <div className="text-sm font-bold text-ink">Driver</div>
                <div className="mt-0.5 text-xs text-ink-subtle">
                  Find and reserve parking
                </div>
              </button>
              <button
                type="button"
                onClick={() => setRole("OWNER")}
                className={`rounded-md border p-3 text-left transition-colors ${
                  role === "OWNER"
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-line bg-white text-ink-muted hover:border-line-strong"
                }`}
              >
                <div className="text-sm font-bold text-ink">Parking host</div>
                <div className="mt-0.5 text-xs text-ink-subtle">
                  List and manage spaces
                </div>
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-name"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Vikram Rao"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="signup-phone"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              Phone number (optional)
            </label>
            <input
              id="signup-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98000 00000"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              Password (minimum 8 characters)
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-4 text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
