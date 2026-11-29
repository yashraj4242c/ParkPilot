import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { formatInrFromPaise, getDefaultSearchWindow } from "../lib/format";
import { CLIENT_FALLBACK_LISTINGS } from "../lib/clientFallback";
import { useAuth } from "../context/AuthContext";

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

const DESTINATIONS = [
  {
    city: "New Delhi",
    query: "Delhi",
    tagline: "Connaught Place, Hauz Khas & South Ex",
    spotCount: "48+ verified spots",
    startingPrice: "₹80/hr",
    gradient: "from-rose-500 via-orange-500 to-amber-500",
    pillBg: "bg-rose-50 text-rose-700 border-rose-200",
    badge: "Heritage & Dining",
    image:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80",
  },
  {
    city: "Mumbai",
    query: "Mumbai",
    tagline: "Bandra West, Pali Hill & Lower Parel",
    spotCount: "36+ verified spots",
    startingPrice: "₹100/hr",
    gradient: "from-cyan-500 via-sky-500 to-indigo-600",
    pillBg: "bg-sky-50 text-sky-700 border-sky-200",
    badge: "Coastal & Business",
    image:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=900&q=80",
  },
  {
    city: "Bengaluru",
    query: "Bengaluru",
    tagline: "Indiranagar 100ft Rd & Koramangala",
    spotCount: "52+ verified spots",
    startingPrice: "₹60/hr",
    gradient: "from-emerald-500 via-teal-500 to-cyan-600",
    pillBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    badge: "Cafes & Tech Hubs",
    image:
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=900&q=80",
  },
  {
    city: "Delhi NCR",
    query: "Cyber",
    tagline: "DLF CyberHub, Phase II & Rapid Metro",
    spotCount: "29+ verified spots",
    startingPrice: "₹90/hr",
    gradient: "from-violet-600 via-purple-600 to-fuchsia-500",
    pillBg: "bg-violet-50 text-violet-700 border-violet-200",
    badge: "Corporate & Nightlife",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
  },
];

const TESTIMONIALS = [
  {
    name: "Ananya Sharma",
    route: "Weekend dinner in Hauz Khas, New Delhi",
    quote:
      "Finding parking near Hauz Khas Village on a Friday night used to ruin our plans. Booking a covered spot ahead of time meant we walked straight into dinner.",
    accent: "from-rose-500 to-orange-400",
    initials: "AS",
  },
  {
    name: "Rohan Kulkarni",
    route: "Client meetings in Bandra West, Mumbai",
    quote:
      "The Pali Hill enclosed garage had clear entry instructions and zero surprises on price. Easily saved me 25 minutes of circling narrow lanes.",
    accent: "from-sky-500 to-indigo-500",
    initials: "RK",
  },
  {
    name: "Meera Nair",
    route: "Cafe hopping on 100ft Road, Bengaluru",
    quote:
      "Super clean booking flow and instant confirmation. Knowing our car was in a gated basement bay let us enjoy the whole afternoon stress-free.",
    accent: "from-emerald-500 to-teal-500",
    initials: "MN",
  },
];

const PREVIEW_SPOTS = [
  {
    listing: CLIENT_FALLBACK_LISTINGS[0],
    walkTime: "2 min walk to Block H",
    image:
      "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=900&q=80",
  },
  {
    listing: CLIENT_FALLBACK_LISTINGS[6],
    walkTime: "3 min walk to Carter Rd",
    image:
      "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=900&q=80",
  },
  {
    listing: CLIENT_FALLBACK_LISTINGS[4],
    walkTime: "1 min walk to 100ft Rd",
    image:
      "https://images.unsplash.com/photo-1470224114660-3f6686c562eb?auto=format&fit=crop&w=900&q=80",
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const defaults = getDefaultSearchWindow();

  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState(defaults.startInput);
  const [endTime, setEndTime] = useState(defaults.endInput);
  const [error, setError] = useState<string | null>(null);
  const [selectedPreviewIdx, setSelectedPreviewIdx] = useState(0);
  const [previewHours, setPreviewHours] = useState(3);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const destReveal = useReveal<HTMLElement>();
  const previewReveal = useReveal<HTMLElement>();
  const storiesReveal = useReveal<HTMLElement>();
  const ctaReveal = useReveal<HTMLElement>();

  const activePreview = PREVIEW_SPOTS[selectedPreviewIdx] ?? PREVIEW_SPOTS[0];
  const previewSpot = activePreview.listing;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const start = new Date(startTime);
    const end = new Date(endTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError("Please select valid arrival and departure times.");
      return;
    }
    if (end <= start) {
      setError("Departure time must be after arrival time.");
      return;
    }

    const params = new URLSearchParams();
    if (location.trim()) params.set("q", location.trim());
    params.set("startTime", start.toISOString());
    params.set("endTime", end.toISOString());

    navigate(`/search?${params.toString()}`);
  };

  const quickSearch = (area: string) => {
    const params = new URLSearchParams();
    params.set("q", area);
    const start = new Date(startTime);
    const end = new Date(endTime);
    if (!Number.isNaN(start.getTime())) params.set("startTime", start.toISOString());
    if (!Number.isNaN(end.getTime())) params.set("endTime", end.toISOString());
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="relative overflow-hidden">
      {/* 1. Aurora Hero Section */}
      <section className="aurora-hero-bg relative border-b border-line/70">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:pt-20 lg:pb-24">
          <div className="mx-auto max-w-3xl text-center animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/85 px-4 py-1.5 text-xs font-semibold text-sky-700 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>Seamless city arrivals across Delhi, Mumbai &amp; Bengaluru</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl leading-[1.08]">
              Arrive effortlessly.{" "}
              <span className="bg-gradient-to-r from-rose-500 via-violet-600 to-teal-500 bg-clip-text text-transparent">
                Explore every destination.
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-ink-muted sm:text-lg">
              Reserve verified garages, valet bays, and private driveways before you set off. Lock in your spot in seconds with transparent hourly rates and zero double-bookings.
            </p>
          </div>

          {/* Search Bar Card */}
          <div
            className="mx-auto mt-10 max-w-5xl rounded-2xl border border-white/80 bg-white/92 p-5 shadow-terminal backdrop-blur-xl sm:p-6 animate-fade-up"
            style={{ animationDelay: "120ms" }}
          >
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
                <div className="md:col-span-4">
                  <label
                    htmlFor="home-location"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-muted"
                  >
                    <MapPin className="h-3.5 w-3.5 text-rose-500" />
                    <span>Where are you heading?</span>
                  </label>
                  <input
                    id="home-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="New Delhi, Bandra, Indiranagar..."
                    className="input-field"
                  />
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="home-arrival"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-muted"
                  >
                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                    <span>Arrival</span>
                  </label>
                  <input
                    id="home-arrival"
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="input-field"
                  />
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="home-departure"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-muted"
                  >
                    <Clock className="h-3.5 w-3.5 text-violet-600" />
                    <span>Departure</span>
                  </label>
                  <input
                    id="home-departure"
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="input-field"
                  />
                </div>

                <div className="md:col-span-2">
                  <button type="submit" className="btn-primary w-full py-3">
                    <Search className="h-4 w-4" />
                    <span>Find Spots</span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {/* Quick vibrant destination chips + subtle live booking indicator */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink-subtle">Popular destinations:</span>
                  {[
                    { label: "New Delhi", q: "Delhi", cls: "hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700" },
                    { label: "Mumbai", q: "Mumbai", cls: "hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700" },
                    { label: "Bengaluru", q: "Bengaluru", cls: "hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700" },
                    { label: "DLF CyberHub", q: "Cyber", cls: "hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700" },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => quickSearch(chip.q)}
                      className={`rounded-full border border-line bg-canvas-card px-3 py-1 font-medium text-ink-muted transition-all hover:-translate-y-0.5 ${chip.cls}`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <div className="hidden items-center gap-2 text-ink-subtle lg:flex">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Instant confirmation &middot; Free 2h cancellation</span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Destination Showcase with Real Photography */}
      <section
        ref={destReveal.ref}
        className={`mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20 reveal-section ${
          destReveal.visible ? "is-visible" : ""
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent">
              Curated Destinations
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Explore vibrant neighborhoods without circling the block
            </h2>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            <span>Browse all destinations</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((dest, idx) => (
            <button
              key={dest.city}
              type="button"
              onClick={() => quickSearch(dest.query)}
              style={{ transitionDelay: `${idx * 75}ms` }}
              className="group relative overflow-hidden rounded-2xl border border-line bg-white text-left shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-hud"
            >
              <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${dest.gradient}`}>
                {!brokenImages[dest.city] && (
                  <img
                    src={dest.image}
                    alt={`${dest.city} neighborhood`}
                    loading="lazy"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [dest.city]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
                <div className="absolute top-3.5 left-3.5 inline-flex rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md border border-white/25">
                  {dest.badge}
                </div>
                <div className="absolute bottom-3.5 left-4 right-4 text-white">
                  <div className="text-xl font-extrabold tracking-tight">
                    {dest.city}
                  </div>
                  <div className="text-xs text-white/85">{dest.spotCount}</div>
                </div>
              </div>

              <div className="p-5">
                <p className="text-sm font-medium text-ink-muted">{dest.tagline}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${dest.pillBg}`}>
                    From {dest.startingPrice}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-accent">
                    Explore{" "}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Interactive Booking Preview */}
      <section
        ref={previewReveal.ref}
        className={`border-y border-line bg-gradient-to-b from-slate-50/80 to-white py-16 lg:py-20 reveal-section ${
          previewReveal.visible ? "is-visible" : ""
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 border border-teal-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Live Booking Preview
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Know your exact spot &amp; total before you drive
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                Pick a destination hub to preview real-time hourly tariffs, verified access instructions, and instant reservation holds.
              </p>

              <div className="mt-6 space-y-2.5">
                {PREVIEW_SPOTS.map((item, idx) => (
                  <button
                    key={item.listing.id}
                    type="button"
                    onClick={() => setSelectedPreviewIdx(idx)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-all duration-200 ${
                      selectedPreviewIdx === idx
                        ? "border-accent bg-white shadow-hud ring-1 ring-accent/20 translate-x-1"
                        : "border-line bg-white/60 hover:bg-white hover:translate-x-0.5"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-ink">{item.listing.title}</span>
                      <span className="text-sm font-bold text-accent">
                        {formatInrFromPaise(item.listing.pricePerHourPaise)}/hr
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-ink-subtle">
                      <span>{item.listing.area}, {item.listing.city}</span>
                      <span className="text-teal-700 font-medium">{item.walkTime}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-terminal transition-all duration-300">
                {/* Preview Bay Photo Banner */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                  {!brokenImages[previewSpot.id] && (
                    <img
                      key={previewSpot.id}
                      src={activePreview.image}
                      alt={previewSpot.title}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [previewSpot.id]: true }))
                      }
                      className="h-full w-full object-cover transition-all duration-500 animate-fade-up"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/95 px-3 py-1 text-xs font-semibold text-white shadow">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Instant Reservation Available
                  </div>
                  <div className="absolute top-4 right-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-900 backdrop-blur animate-float-gentle">
                    {activePreview.walkTime}
                  </div>
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <h3 className="text-xl font-extrabold tracking-tight">
                        {previewSpot.title}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/90">
                        <MapPin className="h-3.5 w-3.5 text-rose-400" />
                        {previewSpot.addressLine}, {previewSpot.city}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-2xl font-extrabold">
                        {formatInrFromPaise(previewSpot.pricePerHourPaise)}
                      </div>
                      <div className="text-[11px] text-white/80">per hour</div>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-canvas-card p-4 border border-line">
                      <div className="text-xs font-semibold text-ink-subtle">Trip Duration</div>
                      <div className="mt-2.5 flex items-center gap-2">
                        {[2, 3, 5, 8].map((hrs) => (
                          <button
                            key={hrs}
                            type="button"
                            onClick={() => setPreviewHours(hrs)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-150 ${
                              previewHours === hrs
                                ? "bg-ink text-white scale-105 shadow-sm"
                                : "bg-white text-ink-muted border border-line hover:border-ink/30"
                            }`}
                          >
                            {hrs} hrs
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-gradient-to-br from-sky-50 to-teal-50 p-4 border border-sky-100">
                      <div className="text-xs font-semibold text-sky-800">Estimated Trip Total</div>
                      <div
                        key={`${previewSpot.id}-${previewHours}`}
                        className="mt-1 text-2xl font-extrabold text-ink animate-fade-up"
                      >
                        {formatInrFromPaise(previewSpot.pricePerHourPaise * previewHours)}
                      </div>
                      <div className="text-xs text-teal-700 font-medium">
                        Free cancellation up to 2h before arrival
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-line bg-canvas-card p-4 text-xs text-ink-muted">
                    <span className="font-semibold text-ink">Arrival note: </span>
                    {previewSpot.instructions}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-ink-subtle">
                      <Compass className="h-4 w-4 text-accent" />
                      <span>Hosted by {previewSpot.ownerName}</span>
                    </div>
                    <Link
                      to={`/listings/${previewSpot.id}`}
                      className="btn-primary py-2.5 px-5"
                    >
                      <span>Preview &amp; Reserve</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Traveler Testimonials */}
      <section
        ref={storiesReveal.ref}
        className={`mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20 reveal-section ${
          storiesReveal.visible ? "is-visible" : ""
        }`}
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
            Traveler Stories
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Trusted by drivers across India&apos;s busiest cities
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <article
              key={item.name}
              style={{ transitionDelay: `${idx * 90}ms` }}
              className="card flex flex-col justify-between border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-hud"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${item.accent} text-xs font-bold text-white shadow-sm`}
                >
                  {item.initials}
                </div>
                <div>
                  <div className="text-sm font-bold text-ink">{item.name}</div>
                  <div className="text-xs text-ink-subtle">{item.route}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Trip Planner CTA */}
      <section
        ref={ctaReveal.ref}
        className={`mx-auto max-w-7xl px-4 pb-20 sm:px-6 reveal-section ${
          ctaReveal.visible ? "is-visible" : ""
        }`}
      >
        <div className="aurora-cta-bg overflow-hidden rounded-3xl shadow-terminal">
          <div className="aurora-cta-glow px-6 py-14 text-center text-white sm:px-12 lg:py-16">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Ready for your next trip?
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              Plan your route, lock your spot, and skip the parking hunt.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/85 sm:text-base">
              Whether it&apos;s a weekend dinner in Connaught Place or a full day in Bandra, reserve your arrival in under 30 seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/search"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
              >
                <span>Plan Your Trip</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={user?.role === "OWNER" ? "/owner" : "/list-your-space"}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
              >
                <span>Host Your Parking Space</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
