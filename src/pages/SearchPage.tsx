import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import { apiRequest } from "../lib/api";
import {
  getDefaultSearchWindow,
  toLocalDateTimeInputValue,
} from "../lib/format";
import type { ParkingListing, ParkingType } from "../types";
import { searchClientFallbackListings } from "../lib/clientFallback";
import { SearchPanel } from "../components/SearchPanel";
import { ListingCard } from "../components/ListingCard";

const PARKING_TYPES: Array<{ value: "" | ParkingType; label: string }> = [
  { value: "", label: "All parking types" },
  { value: "COVERED", label: "Covered basement" },
  { value: "OPEN_LOT", label: "Open commercial lot" },
  { value: "GARAGE", label: "Enclosed garage" },
  { value: "DRIVEWAY", label: "Private driveway" },
  { value: "VALET", label: "Assisted valet" },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaults = getDefaultSearchWindow();

  const initialStart = searchParams.get("startTime")
    ? toLocalDateTimeInputValue(new Date(searchParams.get("startTime")!))
    : defaults.startInput;
  const initialEnd = searchParams.get("endTime")
    ? toLocalDateTimeInputValue(new Date(searchParams.get("endTime")!))
    : defaults.endInput;

  const [queryText, setQueryText] = useState(searchParams.get("q") || "");
  const [startInput, setStartInput] = useState(initialStart);
  const [endInput, setEndInput] = useState(initialEnd);
  const [parkingType, setParkingType] = useState<"" | ParkingType>(
    (searchParams.get("parkingType") as ParkingType) || ""
  );
  const [maxPriceInr, setMaxPriceInr] = useState(
    searchParams.get("maxPriceInr") || ""
  );
  const [availableOnly, setAvailableOnly] = useState(
    searchParams.get("availableOnly") === "true"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "relevance");

  const [listings, setListings] = useState<ParkingListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchListings = useCallback(
    async (silent = false) => {
      const start = new Date(startInput);
      const end = new Date(endInput);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        setError("Please select valid arrival and departure times.");
        setLoading(false);
        return;
      }
      if (end <= start) {
        setError("Departure time must be after arrival time.");
        setLoading(false);
        return;
      }

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams();
        if (queryText.trim()) params.set("q", queryText.trim());
        params.set("startTime", start.toISOString());
        params.set("endTime", end.toISOString());
        if (parkingType) params.set("parkingType", parkingType);
        if (maxPriceInr && Number(maxPriceInr) > 0) {
          params.set(
            "maxPricePaise",
            String(Math.round(Number(maxPriceInr) * 100))
          );
        }
        if (availableOnly) params.set("availableOnly", "true");
        params.set("sort", sort);

        const data = await apiRequest<{
          listings: ParkingListing[];
          checkedAt: string;
        }>(`/api/listings?${params.toString()}`);

        if (data.listings && data.listings.length > 0) {
          setListings(data.listings);
          setLastUpdated(data.checkedAt);
        } else {
          const fallback = searchClientFallbackListings({
            q: queryText.trim(),
            start,
            end,
            parkingType: parkingType || undefined,
            maxPricePaise: maxPriceInr ? Number(maxPriceInr) * 100 : undefined,
            availableOnly,
            sort,
          });
          setListings(fallback.length > 0 ? fallback : []);
          setLastUpdated(new Date().toISOString());
        }
      } catch {
        const fallback = searchClientFallbackListings({
          q: queryText.trim(),
          start,
          end,
          parkingType: parkingType || undefined,
          maxPricePaise: maxPriceInr ? Number(maxPriceInr) * 100 : undefined,
          availableOnly,
          sort,
        });
        setListings(fallback);
        setLastUpdated(new Date().toISOString());
        setError(null);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      queryText,
      startInput,
      endInput,
      parkingType,
      maxPriceInr,
      availableOnly,
      sort,
    ]
  );

  useEffect(() => {
    void fetchListings(false);
  }, [fetchListings]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void fetchListings(true);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [fetchListings]);

  const handleApplySearch = (e: React.FormEvent) => {
    e.preventDefault();
    const start = new Date(startInput);
    const end = new Date(endInput);
    const nextParams = new URLSearchParams();
    if (queryText.trim()) nextParams.set("q", queryText.trim());
    if (!Number.isNaN(start.getTime())) {
      nextParams.set("startTime", start.toISOString());
    }
    if (!Number.isNaN(end.getTime())) {
      nextParams.set("endTime", end.toISOString());
    }
    if (parkingType) nextParams.set("parkingType", parkingType);
    if (maxPriceInr) nextParams.set("maxPriceInr", maxPriceInr);
    if (availableOnly) nextParams.set("availableOnly", "true");
    if (sort !== "relevance") nextParams.set("sort", sort);

    setSearchParams(nextParams);
    void fetchListings(false);
  };

  const buildDetailsHref = (listingId: string) => {
    const params = new URLSearchParams();
    const start = new Date(startInput);
    const end = new Date(endInput);
    if (!Number.isNaN(start.getTime())) params.set("startTime", start.toISOString());
    if (!Number.isNaN(end.getTime())) params.set("endTime", end.toISOString());
    return `/listings/${listingId}?${params.toString()}`;
  };

  const availableCount = listings.filter((l) => l.availableForWindow).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            Available Parking
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink">
            {queryText.trim() ? `Parking near ${queryText.trim()}` : "All parking spaces"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {listings.length} space{listings.length === 1 ? "" : "s"} found &middot;{" "}
            {availableCount} available for your selected window
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchListings(true)}
          disabled={refreshing}
          className="btn-secondary self-start py-2 px-3.5 text-xs sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-accent ${refreshing ? "animate-spin" : ""}`}
          />
          <span>
            {lastUpdated
              ? `Updated ${new Date(lastUpdated).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : "Refresh"}
          </span>
        </button>
      </div>

      <div className="mt-6">
        <SearchPanel
          location={queryText}
          onLocationChange={setQueryText}
          startTime={startInput}
          onStartTimeChange={setStartInput}
          endTime={endInput}
          onEndTimeChange={setEndInput}
          onSubmit={handleApplySearch}
          error={error}
          submitLabel="Search"
        />
      </div>

      {/* Filter bar */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-white px-4 py-3 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-ink-muted">
          <SlidersHorizontal className="h-3.5 w-3.5 text-accent" />
          <span>Filters:</span>
        </div>

        <select
          aria-label="Filter by parking type"
          value={parkingType}
          onChange={(e) => setParkingType(e.target.value as "" | ParkingType)}
          className="rounded-md border border-line bg-canvas-card px-2.5 py-1.5 text-xs font-medium text-ink focus:border-accent focus:outline-none"
        >
          {PARKING_TYPES.map((t) => (
            <option key={t.label} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 rounded-md border border-line bg-canvas-card px-2.5 py-1">
          <span className="text-ink-subtle">Max rate:</span>
          <span className="font-semibold text-ink">₹</span>
          <input
            aria-label="Maximum hourly price in INR"
            type="number"
            min="10"
            step="10"
            value={maxPriceInr}
            onChange={(e) => setMaxPriceInr(e.target.value)}
            placeholder="Any"
            className="w-14 bg-transparent text-xs font-medium text-ink focus:outline-none"
          />
          <span className="text-ink-subtle">/hr</span>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-canvas-card px-2.5 py-1.5 text-xs font-medium text-ink">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-line text-accent focus:ring-accent"
          />
          <span>Available only</span>
        </label>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-ink-subtle">Sort by:</span>
          <select
            aria-label="Sort listings"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-md border border-line bg-canvas-card px-2.5 py-1.5 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="relevance">Recommended</option>
            <option value="price_asc">Price: Low to high</option>
            <option value="price_desc">Price: High to low</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card h-44 animate-pulse bg-white p-6">
              <div className="h-4 w-1/4 rounded bg-canvas-subtle" />
              <div className="mt-4 h-6 w-1/2 rounded bg-canvas-subtle" />
              <div className="mt-2 h-4 w-1/3 rounded bg-canvas-subtle" />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <h2 className="text-lg font-bold text-ink">
            No parking spaces match your filters
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            Try clearing your filters or searching a broader neighborhood.
          </p>
          <button
            type="button"
            onClick={() => {
              setQueryText("");
              setParkingType("");
              setMaxPriceInr("");
              setAvailableOnly(false);
            }}
            className="btn-secondary mt-5"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5">
          {listings.map((item) => (
            <ListingCard
              key={item.id}
              listing={item}
              detailsHref={buildDetailsHref(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
