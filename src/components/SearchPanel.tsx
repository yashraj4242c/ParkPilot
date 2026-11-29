import React from "react";
import { Calendar, Clock, MapPin, Search } from "lucide-react";

interface SearchPanelProps {
  location: string;
  onLocationChange: (value: string) => void;
  startTime: string;
  onStartTimeChange: (value: string) => void;
  endTime: string;
  onEndTimeChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  error?: string | null;
  submitLabel?: string;
}

export function SearchPanel({
  location,
  onLocationChange,
  startTime,
  onStartTimeChange,
  endTime,
  onEndTimeChange,
  onSubmit,
  error,
  submitLabel = "Find parking",
}: SearchPanelProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-lg border border-line-strong bg-white p-2 shadow-hud"
    >
      <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-12 md:divide-y-0 md:divide-x">
        <div className="px-3.5 py-2.5 md:col-span-4">
          <label
            htmlFor="search-location"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted"
          >
            <MapPin className="h-3.5 w-3.5 text-accent" />
            <span>Destination or area</span>
          </label>
          <input
            id="search-location"
            type="text"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            placeholder="New Delhi, Bandra, Indiranagar..."
            className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-ink-faint focus:outline-none"
          />
        </div>

        <div className="px-3.5 py-2.5 md:col-span-3">
          <label
            htmlFor="search-arrival"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted"
          >
            <Calendar className="h-3.5 w-3.5 text-accent" />
            <span>Arrival</span>
          </label>
          <input
            id="search-arrival"
            type="datetime-local"
            value={startTime}
            onChange={(e) => onStartTimeChange(e.target.value)}
            required
            className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
          />
        </div>

        <div className="px-3.5 py-2.5 md:col-span-3">
          <label
            htmlFor="search-departure"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted"
          >
            <Clock className="h-3.5 w-3.5 text-accent" />
            <span>Departure</span>
          </label>
          <input
            id="search-departure"
            type="datetime-local"
            value={endTime}
            onChange={(e) => onEndTimeChange(e.target.value)}
            required
            className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
          />
        </div>

        <div className="flex items-center p-1.5 md:col-span-2">
          <button type="submit" className="btn-primary h-full w-full py-2.5 text-sm">
            <Search className="h-4 w-4" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mx-2 mb-2 mt-1 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
    </form>
  );
}
