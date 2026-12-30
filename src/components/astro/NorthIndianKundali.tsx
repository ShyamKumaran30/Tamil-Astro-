"use client";

import React from "react";
import { GRAHA_LABELS, RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";

interface NorthIndianKundaliProps {
  chart: ChartPayload;
  locale: AstroLocale;
  selectedGraha?: GrahaKey | null;
  onSelectGraha?: (planet: PlanetPosition) => void;
}

const HOUSE_CENTERS: Record<number, { x: number; y: number }> = {
  1: { x: 200, y: 98 },
  2: { x: 100, y: 48 },
  3: { x: 48, y: 100 },
  4: { x: 100, y: 200 },
  5: { x: 48, y: 300 },
  6: { x: 100, y: 352 },
  7: { x: 200, y: 300 },
  8: { x: 300, y: 352 },
  9: { x: 352, y: 300 },
  10: { x: 300, y: 200 },
  11: { x: 352, y: 100 },
  12: { x: 300, y: 48 },
};

const GRAHA_SHORT_EN: Record<GrahaKey, string> = {
  sun: "Su",
  moon: "Mo",
  mars: "Ma",
  mercury: "Me",
  jupiter: "Ju",
  venus: "Ve",
  saturn: "Sa",
  rahu: "Ra",
  ketu: "Ke",
};

const GRAHA_SHORT_TA: Record<GrahaKey, string> = {
  sun: "சூ",
  moon: "சந்",
  mars: "செ",
  mercury: "பு",
  jupiter: "கு",
  venus: "சுக்",
  saturn: "ச",
  rahu: "ரா",
  ketu: "கே",
};

export function NorthIndianKundali({
  chart,
  locale,
  selectedGraha = null,
  onSelectGraha,
}: NorthIndianKundaliProps) {
  const lagnaIdx = RASHI_ORDER.indexOf(chart.core.lagna.rashi);

  const byHouse = new Map<number, PlanetPosition[]>();
  for (const p of chart.planets) {
    const arr = byHouse.get(p.house) ?? [];
    arr.push(p);
    byHouse.set(p.house, arr);
  }

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 400 400"
        className="mx-auto w-full max-w-[460px] rounded-xl border-2 border-blue-900 bg-white shadow-md"
        role="img"
        aria-label={
          locale === "ta"
            ? "வட இந்திய டயமண்ட் ஜாதக கட்டம்"
            : "North Indian Diamond Kundali"
        }
      >
        <rect
          x="10"
          y="10"
          width="380"
          height="380"
          fill="#f8fbff"
          stroke="#1e3a8a"
          strokeWidth="2.2"
        />
        <line x1="10" y1="10" x2="390" y2="390" stroke="#93c5fd" strokeWidth="1.6" />
        <line x1="390" y1="10" x2="10" y2="390" stroke="#93c5fd" strokeWidth="1.6" />
        <polygon
          points="200,10 390,200 200,390 10,200"
          fill="#fef9c3"
          fillOpacity="0.45"
          stroke="#eab308"
          strokeWidth="2"
        />

        {Array.from({ length: 12 }, (_, idx) => {
          const houseNum = idx + 1;
          const rashiNum = ((lagnaIdx + idx) % 12) + 1;
          const rashiKey: RashiKey = RASHI_ORDER[(lagnaIdx + idx) % 12];
          const center = HOUSE_CENTERS[houseNum];
          const planets = byHouse.get(houseNum) ?? [];

          return (
            <g key={houseNum}>
              <text
                x={center.x}
                y={center.y - 16}
                textAnchor="middle"
                className="fill-blue-700 text-[10px] font-bold"
              >
                {houseNum === 1
                  ? locale === "ta"
                    ? `${rashiNum} · லக்`
                    : `${rashiNum} · ASC`
                  : `${rashiNum} (${rashiKey.slice(0, 3)})`}
              </text>

              {planets.map((planet, pIdx) => {
                const offsetX =
                  (pIdx % 2 === 0 ? -1 : 1) * (planets.length > 1 ? 16 : 0);
                const offsetY = Math.floor(pIdx / 2) * 16;
                const isSelected = selectedGraha === planet.graha;
                const label =
                  locale === "ta"
                    ? GRAHA_SHORT_TA[planet.graha]
                    : GRAHA_SHORT_EN[planet.graha];

                return (
                  <g
                    key={planet.graha}
                    onClick={() => onSelectGraha?.(planet)}
                    className={onSelectGraha ? "cursor-pointer" : undefined}
                  >
                    <title>{GRAHA_LABELS[planet.graha][locale]}</title>
                    <text
                      x={center.x + offsetX}
                      y={center.y + 4 + offsetY}
                      textAnchor="middle"
                      className={`text-[11px] font-extrabold ${
                        isSelected ? "fill-yellow-600" : "fill-blue-950"
                      }`}
                    >
                      {label}
                      {planet.isRetrograde ? "*" : ""}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
