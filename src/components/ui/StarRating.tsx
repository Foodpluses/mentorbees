"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type StarRatingProps = {
  value: number | null | undefined;
  outOf?: number;
  size?: number;
  showValue?: boolean;
  reviewCount?: number;
  /** Use on dark navy surfaces. */
  tone?: "light" | "dark";
  className?: string;
  valueClassName?: string;
};

/** Read-only honey star row (supports half stars via fractional avg). */
export function StarRating({
  value,
  outOf = 5,
  size = 14,
  showValue = false,
  reviewCount,
  tone = "light",
  className,
  valueClassName,
}: StarRatingProps) {
  const rating =
    value == null || Number.isNaN(value)
      ? 0
      : Math.max(0, Math.min(outOf, value));
  const hasReviews =
    value != null && (reviewCount == null || reviewCount > 0);
  const emptyClass = tone === "dark" ? "text-white/30" : "text-[#d9d4cb]";
  const filledClass = "fill-honey text-honey";
  const valueTone =
    tone === "dark"
      ? "text-white [&_span]:text-white/65"
      : "text-navy [&_span]:text-muted";

  return (
    <span
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={
        hasReviews
          ? `${rating.toFixed(1)} out of ${outOf} stars${
              reviewCount != null ? ` from ${reviewCount} reviews` : ""
            }`
          : "No reviews yet"
      }
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden>
        {Array.from({ length: outOf }, (_, i) => {
          const fill = Math.max(0, Math.min(1, rating - i));
          if (fill >= 0.75) {
            return (
              <Star
                key={i}
                size={size}
                strokeWidth={1.75}
                className={filledClass}
              />
            );
          }
          if (fill >= 0.25) {
            return (
              <span
                key={i}
                className="relative inline-flex"
                style={{ width: size, height: size }}
              >
                <Star
                  size={size}
                  strokeWidth={1.75}
                  className={cn("absolute inset-0", emptyClass)}
                />
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${Math.round(fill * 100)}%` }}
                >
                  <Star
                    size={size}
                    strokeWidth={1.75}
                    className={filledClass}
                  />
                </span>
              </span>
            );
          }
          return (
            <Star
              key={i}
              size={size}
              strokeWidth={1.75}
              className={emptyClass}
            />
          );
        })}
      </span>
      {showValue ? (
        <span
          className={cn(
            "text-[12.5px] font-semibold tabular-nums",
            valueTone,
            valueClassName,
          )}
        >
          {hasReviews ? rating.toFixed(1) : "New"}
          {hasReviews && reviewCount != null ? (
            <span className="ml-1 font-medium">({reviewCount})</span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}

type StarRatingInputProps = {
  name?: string;
  defaultValue?: number;
  size?: number;
  className?: string;
};

/** Interactive 1–5 star picker for review forms. */
export function StarRatingInput({
  name = "rating",
  defaultValue = 5,
  size = 22,
  className,
}: StarRatingInputProps) {
  const [rating, setRating] = useState(defaultValue);
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? rating;

  return (
    <div className={cn("inline-flex items-center gap-0.5", className)}>
      <input type="hidden" name={name} value={rating} />
      {Array.from({ length: 5 }, (_, i) => {
        const value = i + 1;
        const active = value <= shown;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            onMouseEnter={() => setHovered(value)}
            onMouseLeave={() => setHovered(null)}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            aria-pressed={rating === value}
            className="rounded p-0.5 transition hover:scale-105"
          >
            <Star
              size={size}
              strokeWidth={1.75}
              className={
                active
                  ? "fill-honey text-honey-deep"
                  : "text-[#d9d4cb]"
              }
            />
          </button>
        );
      })}
    </div>
  );
}
