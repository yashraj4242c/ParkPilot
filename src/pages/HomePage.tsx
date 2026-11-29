import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { animate, inView, scroll, stagger } from "motion";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { getDefaultSearchWindow } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { SearchPanel } from "../components/SearchPanel";
import { DestinationCard } from "../components/DestinationCard";

const EASE = [0.22, 1, 0.36, 1] as const;

const DESTINATIONS = [
  {
    city: "New Delhi",
    query: "Delhi",
    neighborhoods: "Connaught Place, Hauz Khas & South Extension",
    image:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80",
  },
  {
    city: "Mumbai",
    query: "Mumbai",
    neighborhoods: "Bandra West, Pali Hill & Lower Parel",
    image:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=900&q=80",
  },
  {
    city: "Bengaluru",
    query: "Bengaluru",
    neighborhoods: "Indiranagar 100ft Road & Koramangala",
    image:
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=900&q=80",
  },
  {
    city: "DLF CyberHub",
    query: "Cyber",
    neighborhoods: "DLF Phase II & Cyber City Concourse",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Find a parking space",
    description:
      "Search by city or neighborhood to compare covered garages, valet bays, and private driveways with clear hourly rates.",
  },
  {
    step: "02",
    title: "Choose your arrival and departure time",
    description:
      "Select your exact arrival and exit window. Only spaces open and unbooked during those hours are available to reserve.",
  },
  {
    step: "03",
    title: "Reserve your spot",
    description:
      "Confirm your booking in seconds and receive clear entry instructions before you set off.",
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
  const [heroImgError, setHeroImgError] = useState(false);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const heroMediaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    if (progressBarRef.current) {
      cleanups.push(
        scroll(
          animate(progressBarRef.current, { scaleX: [0, 1] }, { ease: "linear" })
        )
      );
    }

    if (heroMediaRef.current) {
      cleanups.push(
        scroll(
          animate(heroMediaRef.current, { y: [0, -24] }, { ease: "linear" }),
          {
            target: heroMediaRef.current,
            offset: ["start start", "end start"],
          }
        )
      );
    }

    const stepsSection = document.querySelector(".how-steps-grid");
    if (stepsSection) {
      cleanups.push(
        inView(stepsSection, () => {
          animate(
            ".how-step",
            { opacity: [0, 1], y: [16, 0] },
            { duration: 0.45, delay: stagger(0.09), ease: [0.22, 1, 0.36, 1] }
          );
        })
      );
    }

    return () => {
      cleanups.forEach((stop) => stop());
    };
  }, []);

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
    <div>
      {/* Subtle top scroll progress line */}
      <div
        ref={progressBarRef}
        className="fixed top-16 left-0 right-0 z-30 h-[2px] origin-left bg-accent/80"
        style={{ transform: "scaleX(0)" }}
      />

      {/* Editorial Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Urban Parking Reservations
            </p>
            <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
              Your city.
              <br />
              Your destination.
              <br />
              Your parking.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Reserve verified garages, valet bays, and private driveways in advance—with transparent hourly rates and guaranteed space on arrival.
            </p>
          </motion.div>

          <motion.div
            ref={heroMediaRef}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
            className="lg:col-span-5"
          >
            <div className="overflow-hidden rounded-lg border border-line bg-canvas-subtle aspect-[4/3]">
              {!heroImgError && (
                <img
                  src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=85"
                  alt="Modern covered urban parking facility"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </motion.div>
        </div>

        {/* Integrated Search Panel */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: EASE }}
          className="mt-10 lg:mt-12"
        >
          <SearchPanel
            location={location}
            onLocationChange={setLocation}
            startTime={startTime}
            onStartTimeChange={setStartTime}
            endTime={endTime}
            onEndTimeChange={setEndTime}
            onSubmit={handleSearch}
            error={error}
          />
        </motion.div>
      </section>

      {/* Popular Destinations */}
      <section className="border-t border-line bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                Popular Destinations
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
                Explore busy neighborhoods with confidence
              </h2>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
            >
              <span>Browse all locations</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DESTINATIONS.map((dest, idx) => (
              <DestinationCard
                key={dest.city}
                city={dest.city}
                neighborhoods={dest.neighborhoods}
                imageUrl={dest.image}
                index={idx}
                onSelect={() => quickSearch(dest.query)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How ParkPilot Works */}
      <section className="border-t border-line bg-canvas py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="max-w-xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              How ParkPilot Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
              Three steps from search to arrival
            </h2>
          </motion.div>

          <div className="how-steps-grid mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="how-step border-t-2 border-line-strong pt-5 opacity-0"
              >
                <div className="text-xs font-bold tracking-widest text-accent">
                  {item.step}
                </div>
                <h3 className="mt-2 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Parking Hosts */}
      <section className="border-t border-line bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="grid grid-cols-1 items-center gap-8 rounded-lg border border-line bg-canvas p-8 sm:p-12 lg:grid-cols-12"
          >
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                For Parking Hosts
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
                Turn an unused driveway or commercial bay into reliable income
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                Set your own hourly rate in INR, define daily operating hours, and manage reservations from a single host console with built-in overlap protection.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                to={user?.role === "OWNER" ? "/owner" : "/list-your-space"}
                className="btn-primary py-3 px-5"
              >
                <span>List your space</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
