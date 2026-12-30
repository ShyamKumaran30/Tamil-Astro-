"use client";

import React from "react";
import {
  DIGNITY_LABELS,
  formatGraha,
  formatNakshatra,
  formatRashi,
  GRAHA_GLYPHS,
  HOUSE_NAMES,
  SADE_SATI_LABELS,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type {
  ChartPayload,
  DignityLevel,
  GrahaKey,
  PlanetPosition,
} from "@/lib/astro/types";
import { GrahaCard } from "@/components/astro/GrahaCard";
import { CelestialOrbitWheel } from "@/components/astro/Kundali3DOrrery";
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

interface PlanetaryPositionsPanelProps {
  chart: ChartPayload;
  locale: AstroLocale;
  selectedGraha: GrahaKey | null;
  onSelectGraha: (planet: PlanetPosition) => void;
}

function formatDMS(decimalDeg: number): string {
  const deg = Math.floor(decimalDeg);
  const remMin = (decimalDeg - deg) * 60;
  const min = Math.floor(remMin);
  const sec = Math.floor((remMin - min) * 60);
  return `${String(deg).padStart(2, "0")}° ${String(min).padStart(2, "0")}' ${String(sec).padStart(2, "0")}"`;
}

const DIGNITY_BADGE: Record<DignityLevel, string> = {
  exalted: "border-yellow-500 bg-yellow-100 text-blue-950 font-bold",
  moolatrikona: "border-yellow-400 bg-yellow-50 text-blue-900 font-bold",
  own: "border-blue-600 bg-blue-700 text-white font-semibold",
  friendly: "border-blue-300 bg-blue-100 text-blue-900 font-medium",
  neutral: "border-blue-200 bg-white text-slate-700",
  enemy: "border-blue-300 bg-blue-50 text-blue-950",
  debilitated: "border-yellow-600 bg-yellow-200 text-blue-950 font-semibold",
  unknown: "border-blue-100 bg-white text-slate-600",
};

export function PlanetaryPositionsPanel({
  chart,
  locale,
  selectedGraha,
  onSelectGraha,
}: PlanetaryPositionsPanelProps) {
  const activeDashaLord =
    chart.dashas.find((d) => d.isActive)?.lord ?? chart.dashas[0]?.lord;

  const tSaturn = chart.transits.positions.find((p) => p.graha === "saturn");
  const tJupiter = chart.transits.positions.find((p) => p.graha === "jupiter");

  return (
    <div className="space-y-6">
      <RevealSection>
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="flex flex-col gap-4 xl:col-span-5">
            <div className="temple-card rounded-2xl p-5">
              <h3 className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-blue-900">
                {locale === "ta"
                  ? "நிரயன கோளப்பாதை சக்கரம்"
                  : "SIDEREAL CELESTIAL ORBIT WHEEL"}
              </h3>
              <CelestialOrbitWheel
                chart={chart}
                locale={locale}
                selectedGraha={selectedGraha}
                onSelectGraha={onSelectGraha}
              />
            </div>

            <div className="temple-card rounded-2xl border-l-4 border-l-yellow-400 p-4 text-xs">
              <p className="font-bold uppercase tracking-wider text-blue-900">
                {locale === "ta"
                  ? `கோச்சார நிலை (${chart.transits.dateLocal})`
                  : `Current Gochara (Transit) · ${chart.transits.dateLocal}`}
              </p>
              <div className="mt-2 space-y-1.5 text-slate-800">
                {tJupiter && (
                  <p>
                    ♃ {formatGraha("jupiter", locale)} →{" "}
                    <span className="font-bold text-blue-900">
                      {formatRashi(tJupiter.rashi, locale)}
                    </span>{" "}
                    ({tJupiter.degreeInSign.toFixed(1)}°)
                  </p>
                )}
                {tSaturn && (
                  <p>
                    ♄ {formatGraha("saturn", locale)} →{" "}
                    <span className="font-bold text-blue-900">
                      {formatRashi(tSaturn.rashi, locale)}
                    </span>{" "}
                    ({tSaturn.degreeInSign.toFixed(1)}°)
                  </p>
                )}
                <p className="pt-1 font-bold text-blue-950">
                  <span className="rounded-full bg-yellow-200 px-2.5 py-0.5 text-[11px]">
                    {SADE_SATI_LABELS[chart.transits.sadeSatiStatus][locale]}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="temple-card overflow-hidden rounded-2xl xl:col-span-7">
            <div className="border-b border-blue-200 bg-blue-900 px-5 py-3.5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-yellow-300">
                {locale === "ta"
                  ? "நவக்கிரக நிலைகள் & பாகை அட்டவணை"
                  : "Main Planetary Positions & Degrees"}
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-blue-200 bg-blue-50 text-[11px] uppercase tracking-wider text-blue-900">
                    <th className="px-4 py-3">
                      {locale === "ta" ? "கிரகம்" : "Planet"}
                    </th>
                    <th className="px-3 py-3">
                      {locale === "ta" ? "ராசி" : "Rashi"}
                    </th>
                    <th className="px-3 py-3">
                      {locale === "ta" ? "நட்சத்திரம்" : "Nakshatra & Pada"}
                    </th>
                    <th className="px-3 py-3">
                      {locale === "ta" ? "பாகை" : "Degree"}
                    </th>
                    <th className="px-3 py-3">
                      {locale === "ta" ? "நிலை" : "Status"}
                    </th>
                    <th className="px-4 py-3">
                      {locale === "ta" ? "பாவகம்" : "House"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-100 bg-white">
                  <tr className="bg-yellow-50/80">
                    <td className="px-4 py-2.5 font-bold text-blue-950">
                      {locale === "ta" ? "லக்னம் (ASC)" : "LAGNA (ASC)"}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-blue-900">
                      {formatRashi(chart.core.lagna.rashi, locale)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {formatNakshatra(chart.core.lagna.nakshatra, locale)} · P
                      {chart.core.lagna.pada}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-blue-950">
                      {formatDMS(chart.core.lagna.degreeInSign)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-full border border-yellow-500 bg-yellow-300 px-2 py-0.5 text-[10px] font-bold text-blue-950">
                        {locale === "ta" ? "உதய லக்னம்" : "Ascendant"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700">
                      {HOUSE_NAMES[1][locale]}
                    </td>
                  </tr>

                  {chart.planets.map((planet) => (
                    <tr
                      key={planet.graha}
                      onClick={() => onSelectGraha(planet)}
                      className={`cursor-pointer transition-colors ${
                        selectedGraha === planet.graha
                          ? "bg-yellow-100"
                          : "hover:bg-blue-50/70"
                      }`}
                    >
                      <td className="px-4 py-2.5 font-bold text-blue-950">
                        <span className="mr-1.5 text-blue-700">
                          {GRAHA_GLYPHS[planet.graha]}
                        </span>
                        {formatGraha(planet.graha, locale)}
                        {planet.isRetrograde && (
                          <span className="ml-1.5 rounded bg-yellow-200 px-1.5 py-0.5 text-[10px] font-bold text-blue-950">
                            R
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">
                        {formatRashi(planet.rashi, locale)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {formatNakshatra(planet.nakshatra, locale)} · P
                        {planet.pada}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs text-slate-800">
                        {formatDMS(planet.degreeInSign)}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] ${
                            DIGNITY_BADGE[planet.dignity]
                          }`}
                        >
                          {DIGNITY_LABELS[planet.dignity][locale]}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">
                        {HOUSE_NAMES[planet.house]?.[locale] ??
                          `H${planet.house}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Sacred Navagraha Temple-Arch Gallery */}
      <RevealSection delay={0.05}>
        <section className="space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
              {locale === "ta"
                ? "நவக்கிரக திருவுருவக் காட்சியகம்"
                : "SACRED NAVAGRAHA DEITY PLATES"}
            </p>
            <h3 className="text-lg font-extrabold text-blue-950">
              {locale === "ta"
                ? "கிரகத்தைத் தேர்ந்தெடுத்து ஜென்ம & கோச்சார விவரம் காண்க"
                : "Click Any Graha Card to Inspect Full Temple Arch & Natal/Gochara Details"}
            </h3>
          </div>

          <StaggerGrid className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {chart.planets.map((planet) => (
              <StaggerItem key={planet.graha}>
                <GrahaCard
                  planet={planet}
                  locale={locale}
                  isActiveDasha={activeDashaLord === planet.graha}
                  isTransitFocus={
                    planet.graha === "saturn" &&
                    chart.transits.sadeSatiStatus !== "none"
                  }
                  onSelect={onSelectGraha}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </RevealSection>
    </div>
  );
}
