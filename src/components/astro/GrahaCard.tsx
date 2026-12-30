"use client";

import React from "react";
import { DEITY_MANIFEST } from "@/lib/astro/deityAssets";
import { formatNakshatra, formatRashi } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { PlanetPosition } from "@/lib/astro/types";

interface GrahaCardProps {
  planet: PlanetPosition;
  locale: AstroLocale;
  isActiveDasha?: boolean;
  isTransitFocus?: boolean;
  onSelect: (planet: PlanetPosition) => void;
}

export function GrahaCard({
  planet,
  locale,
  isActiveDasha = false,
  isTransitFocus = false,
  onSelect,
}: GrahaCardProps) {
  const asset = DEITY_MANIFEST[planet.graha];
  const primaryLabel = locale === "ta" ? asset.labelTa : asset.labelEn;
  const secondaryLabel = locale === "ta" ? asset.labelEn : asset.labelTa;

  return (
    <button
      type="button"
      onClick={() => onSelect(planet)}
      className={`group relative flex w-full flex-col overflow-hidden rounded-2xl border-2 bg-white text-left shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 ${
        isActiveDasha
          ? "border-yellow-500 ring-2 ring-yellow-300"
          : "border-blue-200 hover:border-yellow-400"
      }`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-blue-950">
        <img
          src={asset.thumbSrc ?? asset.src}
          alt={locale === "ta" ? asset.altTa : asset.altEn}
          loading="lazy"
          style={{ objectPosition: asset.objectPosition }}
          className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.04] ${
            planet.graha === "sun" ? "object-contain p-2" : "object-cover object-top"
          }`}
        />

        {/* Crisp bottom scrim for readability */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-blue-950 via-blue-950/75 to-transparent" />

        {/* Single top badge row */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {isActiveDasha && (
            <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-950 shadow">
              {locale === "ta" ? "நடப்பு தசை" : "Active Dasha"}
            </span>
          )}
          {isTransitFocus && (
            <span className="rounded-full bg-blue-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
              {locale === "ta" ? "கோச்சாரம்" : "Transit"}
            </span>
          )}
          {planet.isRetrograde && (
            <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-blue-900 shadow">
              {locale === "ta" ? "வக்ரம் (R)" : "Vakri (R)"}
            </span>
          )}
        </div>

        {/* Bottom data overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-bold text-yellow-300">
              {primaryLabel}{" "}
              <span className="text-xs font-normal text-blue-100">
                {secondaryLabel}
              </span>
            </h3>
            <span className="rounded bg-blue-700 px-1.5 py-0.5 text-[11px] font-bold text-yellow-300">
              H{planet.house}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-white">
            {formatRashi(planet.rashi, locale)} · {planet.degreeInSign.toFixed(1)}°
          </p>
          <p className="mt-0.5 truncate text-[11px] text-blue-200">
            {formatNakshatra(planet.nakshatra, locale)} (
            {locale === "ta" ? `பாதம் ${planet.pada}` : `Pada ${planet.pada}`})
          </p>
        </div>
      </div>
    </button>
  );
}
