import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import type { ParkingListing, ParkingType } from "../types";
import {
  formatDuration,
  formatInrFromPaise,
  formatOperatingHours,
  parkingTypeLabel,
} from "../lib/format";

const TYPE_IMAGES: Record<ParkingType, string> = {
  COVERED:
    "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80",
  GARAGE:
    "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80",
  VALET:
    "https://images.unsplash.com/photo-1470224114660-3f6686c562eb?auto=format&fit=crop&w=800&q=80",
  DRIVEWAY:
    "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80",
  OPEN_LOT:
    "https://images.unsplash.com/photo-1545179605-1296651e9d43?auto=format&fit=crop&w=800&q=80",
};

interface ListingCardProps {
  listing: ParkingListing;
  detailsHref: string;
}

export function ListingCard({ listing, detailsHref }: ListingCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-line-strong hover:shadow-card sm:flex-row"
    >
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-canvas-subtle sm:h-auto sm:w-52">
        {!imgError && (
          <img
            src={TYPE_IMAGES[listing.parkingType]}
            alt={listing.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                {parkingTypeLabel(listing.parkingType)}
              </span>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-ink">
                {listing.title}
              </h2>
            </div>

            <div className="shrink-0 text-right">
              <div className="text-lg font-bold text-ink">
                {formatInrFromPaise(listing.pricePerHourPaise)}
                <span className="text-xs font-normal text-ink-subtle">/hr</span>
              </div>
              {listing.estimatedTotalPaise && listing.durationMinutes ? (
                <div className="text-xs font-medium text-ink-muted">
                  {formatInrFromPaise(listing.estimatedTotalPaise)} total ({formatDuration(listing.durationMinutes)})
                </div>
              ) : null}
            </div>
          </div>

          <p className="mt-2.5 flex items-center gap-1.5 text-sm text-ink-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
            <span>
              {listing.area}, {listing.city} &middot; {listing.addressLine}
            </span>
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-subtle">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>
              {formatOperatingHours(listing.availableFromHour, listing.availableToHour)}
            </span>
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line-subtle pt-4">
          {listing.availableForWindow ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <span className="h-2 w-2 rounded-full bg-accent" />
              Available for selected window
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <span className="h-2 w-2 rounded-full bg-amber-600" />
              {listing.unavailableReason || "Unavailable"}
            </span>
          )}

          <Link
            to={detailsHref}
            className={
              listing.availableForWindow
                ? "btn-primary py-2 px-4 text-xs"
                : "btn-secondary py-2 px-4 text-xs"
            }
          >
            <span>{listing.availableForWindow ? "View & reserve" : "Inspect"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
