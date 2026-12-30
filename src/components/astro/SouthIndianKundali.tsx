"use client";

import React from "react";
import { GRAHA_LABELS, RASHI_LABELS, type RashiKey } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";

interface SouthIndianKundaliProps {
  chart: ChartPayload;
  locale: AstroLocale;
  chartType?: "rashi" | "navamsha";
  selectedGraha?: GrahaKey | null;
  onSelectGraha?: (planet: PlanetPosition) => void;
}

const SOUTH_GRID: { rashi: RashiKey; col: number; row: number }[] = [
  { rashi: "Meena", col: 0, row: 0 },
  { rashi: "Mesha", col: 1, row: 0 },
  { rashi: "Vrishabha", col: 2, row: 0 },
  { rashi: "Mithuna", col: 3, row: 0 },
  { rashi: "Karka", col: 3, row: 1 },
  { rashi: "Simha", col: 3, row: 2 },
  { rashi: "Kanya", col: 3, row: 3 },
  { rashi: "Tula", col: 2, row: 3 },
  { rashi: "Vrishchika", col: 1, row: 3 },
  { rashi: "Dhanus", col: 0, row: 3 },
  { rashi: "Makara", col: 0, row: 2 },
  { rashi: "Kumbha", col: 0, row: 1 },
];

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

export function SouthIndianKundali({
  chart,
  locale,
  chartType = "rashi",
  selectedGraha = null,
  onSelectGraha,
}: SouthIndianKundaliProps) {
  const isNavamsha = chartType === "navamsha";
  const lagnaKey = isNavamsha
    ? chart.core.lagna.navamshaRashi
    : chart.core.lagna.rashi;
  const moonPlanet = chart.planets.find((p) => p.graha === "moon");
  const rashiKey = isNavamsha
    ? moonPlanet?.navamshaRashi ?? chart.core.rashi.name
    : chart.core.rashi.name;
  const activeDashaLord =
    chart.dashas.find((d) => d.isActive)?.lord ?? chart.dashas[0]?.lord;

  const byRashi = new Map<RashiKey, PlanetPosition[]>();
  for (const planet of chart.planets) {
    const targetSign = isNavamsha ? planet.navamshaRashi : planet.rashi;
    const list = byRashi.get(targetSign) ?? [];
    list.push(planet);
    byRashi.set(targetSign, list);
  }

  const cellSize = 132;
  const boardSize = cellSize * 4;

  return (
    <div className="w-full">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${boardSize} ${boardSize}`}
          className="mx-auto w-full max-w-[500px] rounded-xl border-2 border-blue-900 bg-white shadow-md"
          role="img"
          aria-label={
            isNavamsha
              ? locale === "ta"
                ? "தென்னிந்திய நவாம்ச கட்டம்"
                : "South Indian Navamsha (D9) Chart"
              : locale === "ta"
                ? "தென்னிந்திய ராசி கட்டம்"
                : "South Indian Rashi (D1) Chart"
          }
        >
          {/* Center Hub */}
          <rect
            x={cellSize}
            y={cellSize}
            width={cellSize * 2}
            height={cellSize * 2}
            fill="#1e3a8a"
            stroke="#facc15"
            strokeWidth={2}
          />
          <text
            x={boardSize / 2}
            y={boardSize / 2 - 22}
            textAnchor="middle"
            className="fill-yellow-300 text-[13px] font-bold tracking-wider"
          >
            {isNavamsha
              ? locale === "ta"
                ? "நவாம்சம் (அம்சம் D9)"
                : "NAVAMSHA (D9)"
              : locale === "ta"
                ? "ராசி கட்டம் (D1)"
                : "RASHI CHART (D1)"}
          </text>
          <text
            x={boardSize / 2}
            y={boardSize / 2 + 4}
            textAnchor="middle"
            className="fill-white text-[12px] font-semibold"
          >
            {locale === "ta"
              ? `${RASHI_LABELS[rashiKey].ta} · பாதம் ${chart.core.nakshatra.pada}`
              : `${rashiKey} · Pada ${chart.core.nakshatra.pada}`}
          </text>
          <text
            x={boardSize / 2}
            y={boardSize / 2 + 26}
            textAnchor="middle"
            className="fill-blue-100 text-[11px]"
          >
            {locale === "ta"
              ? `லக்னம்: ${RASHI_LABELS[lagnaKey].ta}`
              : `Lagna: ${lagnaKey}`}
          </text>

          {SOUTH_GRID.map(({ rashi, col, row }) => {
            const x = col * cellSize;
            const y = row * cellSize;
            const isLagna = lagnaKey === rashi;
            const isRashi = rashiKey === rashi;
            const planets = byRashi.get(rashi) ?? [];
            const label = RASHI_LABELS[rashi][locale].split("(")[0].trim();

            return (
              <g key={rashi}>
                <rect
                  x={x}
                  y={y}
                  width={cellSize}
                  height={cellSize}
                  fill={
                    isLagna
                      ? "#fef9c3"
                      : isRashi
                        ? "#eff6ff"
                        : "#ffffff"
                  }
                  stroke={isLagna ? "#eab308" : "#93c5fd"}
                  strokeWidth={isLagna ? 2.4 : 1.3}
                />

                <text
                  x={x + 8}
                  y={y + 18}
                  className="fill-blue-950 text-[10.5px] font-semibold"
                >
                  {label}
                </text>

                {isLagna && (
                  <text
                    x={x + cellSize - 8}
                    y={y + 18}
                    textAnchor="end"
                    className="fill-blue-900 text-[10px] font-extrabold"
                  >
                    {locale === "ta" ? "லக்" : "ASC"}
                  </text>
                )}
                {!isLagna && isRashi && (
                  <text
                    x={x + cellSize - 8}
                    y={y + 18}
                    textAnchor="end"
                    className="fill-blue-700 text-[10px] font-extrabold"
                  >
                    {locale === "ta" ? "ரா" : "Mo"}
                  </text>
                )}

                {planets.map((planet, idx) => {
                  const colIdx = idx % 3;
                  const rowIdx = Math.floor(idx / 3);
                  const px = x + 10 + colIdx * 39;
                  const py = y + 48 + rowIdx * 28;
                  const isSelected = selectedGraha === planet.graha;
                  const isDasha = activeDashaLord === planet.graha;
                  const glyph =
                    locale === "ta"
                      ? GRAHA_SHORT_TA[planet.graha]
                      : GRAHA_SHORT_EN[planet.graha];

                  return (
                    <g
                      key={planet.graha}
                      onClick={() => onSelectGraha?.(planet)}
                      className={onSelectGraha ? "cursor-pointer" : undefined}
                    >
                      <title>
                        {`${GRAHA_LABELS[planet.graha][locale]} · ${planet.degreeInSign.toFixed(1)}°${
                          planet.isRetrograde ? " (R)" : ""
                        }`}
                      </title>
                      <rect
                        x={px - 2}
                        y={py - 14}
                        width={34}
                        height={21}
                        rx={5}
                        fill={
                          isSelected
                            ? "#facc15"
                            : isDasha
                              ? "#1d4ed8"
                              : "#dbeafe"
                        }
                        stroke={
                          isSelected
                            ? "#1e3a8a"
                            : isDasha
                              ? "#facc15"
                              : "#3b82f6"
                        }
                        strokeWidth={1.1}
                      />
                      <text
                        x={px + 15}
                        y={py}
                        textAnchor="middle"
                        className={`text-[10.5px] font-bold ${
                          isSelected
                            ? "fill-blue-950"
                            : isDasha
                              ? "fill-white"
                              : "fill-blue-950"
                        }`}
                      >
                        {glyph}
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
      <p className="mt-2 text-center text-[11px] text-slate-600">
        {locale === "ta"
          ? "* வக்ரம் · லக் = லக்னம் · ரா = சந்திர ராசி. கிரகத்தைக் கிளிக் செய்தால் முழு விவரம் திறக்கும்."
          : "* Retrograde · ASC = Lagna · Mo = Moon Rashi. Click any Graha chip to inspect."}
      </p>
    </div>
  );
}
