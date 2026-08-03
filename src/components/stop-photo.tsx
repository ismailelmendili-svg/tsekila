"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { StopDetail } from "@/lib/types";

interface StopPhotoProps {
  stop: StopDetail;
  /** Matches the `sizes` hint to how wide the image actually renders. */
  sizes: string;
  className?: string;
  priority?: boolean;
  children?: React.ReactNode;
}

/**
 * A stop's real photograph, with the stop's gradient sitting underneath as
 * both the loading placeholder and the fallback if the image 404s — so a
 * broken remote image degrades to the old look instead of a blank box.
 */
export function StopPhoto({
  stop,
  sizes,
  className,
  priority = false,
  children,
}: StopPhotoProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn("relative overflow-hidden bg-muted", className)}
      style={{ backgroundImage: stop.gradient }}
    >
      {!failed && (
        <Image
          src={stop.photo.src}
          alt={stop.photo.alt}
          fill
          sizes={sizes}
          priority={priority}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "object-cover transition-opacity duration-500",
            loaded ? "opacity-100" : "opacity-0",
          )}
        />
      )}
      {children}
    </div>
  );
}

/** Small, unobtrusive credit line — these photos are CC-licensed. */
export function PhotoCredit({ stop, className }: { stop: StopDetail; className?: string }) {
  return (
    <a
      href={stop.photo.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "text-[10px] font-medium text-muted-foreground/80 underline-offset-2 hover:underline",
        className,
      )}
    >
      Photo: {stop.photo.author} · {stop.photo.license}
    </a>
  );
}
