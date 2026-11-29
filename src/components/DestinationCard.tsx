import { useState } from "react";
import { ArrowRight } from "lucide-react";

interface DestinationCardProps {
  city: string;
  neighborhoods: string;
  imageUrl: string;
  onSelect: () => void;
}

export function DestinationCard({
  city,
  neighborhoods,
  imageUrl,
  onSelect,
}: DestinationCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-white text-left transition-colors hover:border-line-strong"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-canvas-subtle">
        {!imgError && (
          <img
            src={imageUrl}
            alt={city}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="text-base font-bold text-ink">{city}</h3>
          <p className="mt-1 text-sm text-ink-muted">{neighborhoods}</p>
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
          <span>View parking</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </div>
      </div>
    </button>
  );
}
