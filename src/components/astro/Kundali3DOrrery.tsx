"use client";

import React, { useState } from "react";
import {
  formatGraha,
  formatRashi,
  GRAHA_GLYPHS,
  RASHI_ORDER,
  RASHI_SYMBOLS,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";
import { NorthIndianKundali } from "@/components/astro/NorthIndianKundali";
import { SouthIndianKundali } from "@/components/astro/SouthIndianKundali";

interface Kundali3DOrreryProps {
  chart: ChartPayload;
  locale: AstroLocale;
  selectedGraha?: GrahaKey | null;
  onSelectGraha?: (planet: PlanetPosition) => void;
  initialView?: "south" | "navamsha" | "north" | "orrery";
}

const ORBIT_RADII: Record<GrahaKey, number> = {
  sun: 0,
  mercury: 46,
  venus: 64,
  moon: 82,
  mars: 100,
  jupiter: 118,
  saturn: 136,
  rahu: 152,
  ketu: 152,
};

export function CelestialOrbitWheel({
  chart,
  locale,
  selectedGraha = null,
  onSelectGraha,
}: Omit<Kundali3DOrreryProps, "initialView">) {
  const [hovered, setHovered] = useState<GrahaKey | null>(null);

  const cx = 230;
  const cy = 230;
  const outerR = 205;
  const innerZodiacR = 168;

  const lagnaAngle = (chart.core.lagna.siderealLongitude - 90) * (Math.PI / 180);
  const lagnaX = cx + Math.cos(lagnaAngle) * innerZodiacR;
  const lagnaY = cy + Math.sin(lagnaAngle) * innerZodiacR;

  return (
    <div className="relative mx-auto w-full max-w-[470px]">
      <svg
        viewBox="0 0 460 460"
        className="w-full drop-shadow-md"
        role="img"
        aria-label={
          locale === "ta"
            ? "ராசி சக்கரம் மற்றும் கிரக சுற்றுப்பாதை"
            : "Celestial Zodiac Orbit Wheel"
        }
      >
        <defs>
          <radialGradient id="sunGlowWhite" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="1" />
            <stop offset="60%" stopColor="#eab308" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle
          cx={cx}
          cy={cy}
          r={outerR}
          fill="#1e3a8a"
          stroke="#facc15"
          strokeWidth={3}
        />
        <circle
          cx={cx}
          cy={cy}
          r={innerZodiacR}
          fill="#f8fbff"
          stroke="#eab308"
          strokeWidth={2}
        />

        {RASHI_ORDER.map((rashi, idx) => {
          const startDeg = idx * 30 - 90;
          const midDeg = startDeg + 15;
          const rad1 = (startDeg * Math.PI) / 180;
          const radMid = (midDeg * Math.PI) / 180;
          const x1 = cx + Math.cos(rad1) * innerZodiacR;
          const y1 = cy + Math.sin(rad1) * innerZodiacR;
          const x2 = cx + Math.cos(rad1) * outerR;
          const y2 = cy + Math.sin(rad1) * outerR;
          const lx = cx + Math.cos(radMid) * ((innerZodiacR + outerR) / 2);
          const ly = cy + Math.sin(radMid) * ((innerZodiacR + outerR) / 2);

          const isMoonRashi = chart.core.rashi.name === rashi;
          const isLagnaRashi = chart.core.lagna.rashi === rashi;

          return (
            <g key={rashi}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(250, 204, 21, 0.55)"
                strokeWidth={1.1}
              />
              <text
                x={lx}
                y={ly + 5}
                textAnchor="middle"
                className={`text-[15px] ${
                  isLagnaRashi
                    ? "fill-yellow-300 font-bold"
                    : isMoonRashi
                      ? "fill-white font-bold"
                      : "fill-blue-100"
                }`}
              >
                {RASHI_SYMBOLS[rashi]}
              </text>
            </g>
          );
        })}

        {[46, 64, 82, 100, 118, 136, 152].map((r) => (
          <circle
            key={r}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#bfdbfe"
            strokeDasharray={r === 152 ? "3 4" : undefined}
            strokeWidth={1.1}
          />
        ))}

        <line
          x1={cx}
          y1={cy}
          x2={lagnaX}
          y2={lagnaY}
          stroke="#eab308"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <circle cx={lagnaX} cy={lagnaY} r={5} fill="#eab308" stroke="#1e3a8a" strokeWidth={1.5} />
        <circle cx={cx} cy={cy} r={28} fill="url(#sunGlowWhite)" />

        {chart.planets.map((planet) => {
          const angle = (planet.siderealLongitude - 90) * (Math.PI / 180);
          const orbitR = ORBIT_RADII[planet.graha] || 90;
          const px = orbitR === 0 ? cx : cx + Math.cos(angle) * orbitR;
          const py = orbitR === 0 ? cy : cy + Math.sin(angle) * orbitR;
          const isFocus =
            selectedGraha === planet.graha || hovered === planet.graha;

          return (
            <g
              key={planet.graha}
              onMouseEnter={() => setHovered(planet.graha)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelectGraha?.(planet)}
              className="cursor-pointer"
            >
              <title>
                {`${formatGraha(planet.graha, locale)} · ${formatRashi(
                  planet.rashi,
                  locale
                )} ${planet.degreeInSign.toFixed(1)}°`}
              </title>

              {orbitR > 0 && (
                <line
                  x1={px}
                  y1={py}
                  x2={cx + Math.cos(angle) * innerZodiacR}
                  y2={cy + Math.sin(angle) * innerZodiacR}
                  stroke="#1d4ed8"
                  strokeOpacity={isFocus ? 0.75 : 0.2}
                  strokeWidth={isFocus ? 1.8 : 0.9}
                />
              )}

              <circle
                cx={px}
                cy={py}
                r={isFocus ? 13 : 10.5}
                fill={isFocus ? "#facc15" : "#1e3a8a"}
                stroke={isFocus ? "#1e3a8a" : "#facc15"}
                strokeWidth={2}
              />
              <text
                x={px}
                y={py + 4}
                textAnchor="middle"
                className={`text-[11px] font-bold ${
                  isFocus ? "fill-blue-950" : "fill-yellow-300"
                }`}
              >
                {GRAHA_GLYPHS[planet.graha]}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[11px] font-semibold text-blue-950">
        <span className="flex items-center gap-1.5 rounded-full border border-yellow-400 bg-yellow-50 px-3 py-1">
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
          {locale === "ta" ? "லக்னம்" : "Ascendant"}:{" "}
          {formatRashi(chart.core.lagna.rashi, locale)} (
          {chart.core.lagna.degreeInSign.toFixed(1)}°)
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-700" />
          {locale === "ta" ? "ராசி" : "Moon Rashi"}:{" "}
          {formatRashi(chart.core.rashi.name, locale)}
        </span>
      </div>
    </div>
  );
}

export function Kundali3DOrrery({
  chart,
  locale,
  selectedGraha = null,
  onSelectGraha,
  initialView = "south",
}: Kundali3DOrreryProps) {
  const [view, setView] = useState<"south" | "navamsha" | "north" | "orrery">(
    initialView
  );

  return (
    <section className="temple-card rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
            {locale === "ta"
              ? "ராசி / நவாம்சம் / வட இந்திய / சக்கரம்"
              : "Rashi (D1), Navamsha (D9), North Indian & Orbit Wheel"}
          </p>
          <h2 className="text-lg font-extrabold text-blue-950">
            {locale === "ta"
              ? "ஜாதகக் கட்டம் & நவாம்சம்"
              : "Interactive Kundali & Navamsha"}
          </h2>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-blue-200 bg-blue-50 p-1 text-xs">
          {(
            [
              { id: "south", en: "Rashi (D1)", ta: "ராசி (D1)" },
              { id: "navamsha", en: "Navamsha (D9)", ta: "நவாம்சம் (D9)" },
              { id: "north", en: "North Indian", ta: "வட இந்திய" },
              { id: "orrery", en: "Orbit Wheel", ta: "ராசி சக்கரம்" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                view === item.id
                  ? "bg-blue-700 text-white shadow-sm ring-1 ring-yellow-300"
                  : "text-blue-900 hover:bg-white"
              }`}
            >
              {locale === "ta" ? item.ta : item.en}
            </button>
          ))}
        </div>
      </div>

      {view === "south" && (
        <SouthIndianKundali
          chart={chart}
          locale={locale}
          chartType="rashi"
          selectedGraha={selectedGraha}
          onSelectGraha={onSelectGraha}
        />
      )}
      {view === "navamsha" && (
        <SouthIndianKundali
          chart={chart}
          locale={locale}
          chartType="navamsha"
          selectedGraha={selectedGraha}
          onSelectGraha={onSelectGraha}
        />
      )}
      {view === "north" && (
        <NorthIndianKundali
          chart={chart}
          locale={locale}
          selectedGraha={selectedGraha}
          onSelectGraha={onSelectGraha}
        />
      )}
      {view === "orrery" && (
        <CelestialOrbitWheel
          chart={chart}
          locale={locale}
          selectedGraha={selectedGraha}
          onSelectGraha={onSelectGraha}
        />
      )}
    </section>
  );
}
