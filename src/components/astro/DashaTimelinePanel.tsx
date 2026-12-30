"use client";

import React, { useState } from "react";
import { DEITY_MANIFEST } from "@/lib/astro/deityAssets";
import { formatGraha } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";
import { RevealSection } from "@/components/ui/MotionPrimitives";

interface DashaTimelinePanelProps {
  chart: ChartPayload;
  locale: AstroLocale;
  onSelectGraha: (planet: PlanetPosition) => void;
}

export function DashaTimelinePanel({
  chart,
  locale,
  onSelectGraha,
}: DashaTimelinePanelProps) {
  const activeDasha = chart.dashas.find((d) => d.isActive) ?? chart.dashas[0];
  const [expandedLord, setExpandedLord] = useState<GrahaKey | null>(
    activeDasha?.lord ?? null
  );

  if (!activeDasha) return null;
  const activeAsset = DEITY_MANIFEST[activeDasha.lord];
  const activeAntar = activeDasha.antardashas?.find((a) => a.isActive);

  function openLordDrawer(lord: GrahaKey) {
    const p = chart.planets.find((pl) => pl.graha === lord);
    if (p) onSelectGraha(p);
  }

  return (
    <div className="space-y-6">
      <RevealSection>
        <section className="overflow-hidden rounded-2xl border-2 border-yellow-400 bg-gradient-to-r from-blue-950 via-blue-900 to-blue-800 p-6 text-white shadow-xl">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div className="flex-1">
              <p className="text-[11px] font-bold uppercase tracking-widest text-yellow-300">
                {locale === "ta"
                  ? "120-ஆண்டு விம்சோத்தரி மகாதசை"
                  : "VIMSHOTTARI MAHADASHA · 120-YEAR CYCLE"}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-white">
                {locale === "ta"
                  ? `நடப்பு மகாதசை: ${formatGraha(activeDasha.lord, "ta")}`
                  : `Current Mahadasha: ${formatGraha(activeDasha.lord, "en")}`}
              </h2>
              <p className="mt-1 text-xs text-blue-100">
                {locale === "ta"
                  ? `ஜென்ம தசை: ${formatGraha(chart.core.janmaDasha, "ta")} · காலம்: ${activeDasha.startIso} முதல் ${activeDasha.endIso} வரை (${activeDasha.durationYears} ஆண்டுகள்)`
                  : `Janma Dasha: ${formatGraha(chart.core.janmaDasha, "en")} · Active Period: ${activeDasha.startIso} to ${activeDasha.endIso} (${activeDasha.durationYears} Years)`}
              </p>
              {chart.core.dashaBalanceAtBirth && (
                <p className="mt-1.5 inline-block rounded-full bg-yellow-400 px-3 py-0.5 text-xs font-bold text-blue-950">
                  {locale === "ta"
                    ? `ஜென்ம திசை இருப்பு: ${formatGraha(chart.core.dashaBalanceAtBirth.lord, "ta")} — ${chart.core.dashaBalanceAtBirth.years} வருடம், ${chart.core.dashaBalanceAtBirth.months} மாதம், ${chart.core.dashaBalanceAtBirth.days} நாள்`
                    : `Dasha Balance at Birth: ${formatGraha(chart.core.dashaBalanceAtBirth.lord, "en")} — ${chart.core.dashaBalanceAtBirth.years}y ${chart.core.dashaBalanceAtBirth.months}m ${chart.core.dashaBalanceAtBirth.days}d`}
                </p>
              )}

              <div className="mt-4 max-w-xl">
                <div className="mb-1.5 flex justify-between text-xs text-blue-100">
                  <span>{activeDasha.startIso}</span>
                  <span className="font-bold text-yellow-300">
                    {activeDasha.progressPercent}%{" "}
                    {locale === "ta" ? "நடப்பு காலம்" : "Active Elapsed"}
                  </span>
                  <span>{activeDasha.endIso}</span>
                </div>
                <div className="relative h-3 w-full overflow-hidden rounded-full border border-yellow-300/60 bg-blue-950">
                  <div
                    style={{
                      width: `${Math.max(4, activeDasha.progressPercent)}%`,
                    }}
                    className="hero-gold-shimmer h-full rounded-full"
                  />
                </div>
                {activeAntar && (
                  <p className="mt-2 text-xs font-medium text-yellow-200">
                    {locale === "ta"
                      ? `நடப்பு புக்தி (Antardasha): ${formatGraha(activeDasha.lord, "ta")} – ${formatGraha(activeAntar.lord, "ta")} (${activeAntar.startIso} → ${activeAntar.endIso})`
                      : `Current Antardasha: ${formatGraha(activeDasha.lord, "en")} – ${formatGraha(activeAntar.lord, "en")} (${activeAntar.startIso} → ${activeAntar.endIso})`}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openLordDrawer(activeDasha.lord)}
              className="group flex items-center gap-3 rounded-2xl border-2 border-yellow-300 bg-white p-3 text-left text-blue-950 shadow-lg transition hover:bg-yellow-50"
            >
              <img
                src={activeAsset.thumbSrc ?? activeAsset.src}
                alt={locale === "ta" ? activeAsset.altTa : activeAsset.altEn}
                className="h-24 w-20 rounded-xl border border-blue-200 object-cover object-top"
              />
              <div>
                <p className="text-sm font-extrabold text-blue-950">
                  {locale === "ta" ? activeAsset.labelTa : activeAsset.labelEn}
                </p>
                <p className="text-[11px] font-medium text-blue-700">
                  {locale === "ta" ? "தசை நாதன்" : "Dasha Lord"}
                </p>
                <p className="mt-1 text-[11px] font-bold text-blue-700 group-hover:underline">
                  {locale === "ta" ? "கிரக நிலை காண்க →" : "Inspect Graha →"}
                </p>
              </div>
            </button>
          </div>
        </section>
      </RevealSection>

      <RevealSection delay={0.05}>
        <section className="temple-card overflow-hidden rounded-2xl">
          <div className="border-b border-blue-200 bg-blue-900 px-5 py-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-yellow-300">
              {locale === "ta"
                ? "விம்சோத்தரி மகாதசை & புக்தி அட்டவணை"
                : "120-Year Vimshottari Mahadasha Timeline Table"}
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-blue-200 bg-blue-50 text-[11px] uppercase tracking-wider text-blue-900">
                  <th className="px-5 py-3">
                    {locale === "ta" ? "கிரகம் (மகாதசை)" : "Planet (Mahadasha)"}
                  </th>
                  <th className="px-4 py-3">
                    {locale === "ta" ? "கால அளவு" : "Duration"}
                  </th>
                  <th className="px-4 py-3">
                    {locale === "ta"
                      ? "தொடக்கம் – முடிவு"
                      : "Period (Start – End)"}
                  </th>
                  <th className="px-4 py-3">
                    {locale === "ta" ? "நிலை" : "Status"}
                  </th>
                  <th className="px-5 py-3">
                    {locale === "ta"
                      ? "நிறைவு / முன்னேற்றம்"
                      : "Progress / Timeline"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100 bg-white">
                {chart.dashas.map((d) => {
                  const isExpanded = expandedLord === d.lord;
                  const statusLabel = d.isActive
                    ? locale === "ta"
                      ? "★ நடப்பு காலம்"
                      : "★ ACTIVE CURRENT"
                    : d.progressPercent === 100
                      ? locale === "ta"
                        ? "நிறைவடைந்தது"
                        : "Completed"
                      : locale === "ta"
                        ? "வரவிருக்கும் காலம்"
                        : "Future Period";

                  return (
                    <React.Fragment key={`${d.lord}-${d.startIso}`}>
                      <tr
                        onClick={() =>
                          setExpandedLord(isExpanded ? null : d.lord)
                        }
                        className={`cursor-pointer transition-colors ${
                          d.isActive
                            ? "bg-yellow-50 hover:bg-yellow-100/80"
                            : "hover:bg-blue-50/70"
                        }`}
                      >
                        <td className="px-5 py-3.5 font-bold text-blue-950">
                          {formatGraha(d.lord, locale)}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                          {d.durationYears}{" "}
                          {locale === "ta" ? "ஆண்டுகள்" : "Years"}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                          {d.startIso} → {d.endIso}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-bold ${
                              d.isActive
                                ? "bg-yellow-400 text-blue-950"
                                : d.progressPercent === 100
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-blue-700 text-white"
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="h-2.5 w-28 overflow-hidden rounded-full border border-blue-200 bg-blue-50">
                              <div
                                style={{ width: `${d.progressPercent}%` }}
                                className={`h-full rounded-full ${
                                  d.isActive
                                    ? "bg-yellow-500"
                                    : d.progressPercent === 100
                                      ? "bg-blue-700"
                                      : "bg-blue-200"
                                }`}
                              />
                            </div>
                            <span className="text-[11px] font-semibold text-blue-900">
                              {d.progressPercent}%
                            </span>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && d.antardashas && (
                        <tr className="bg-blue-50/60">
                          <td colSpan={5} className="px-6 py-4">
                            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-blue-900">
                              {locale === "ta"
                                ? `${formatGraha(d.lord, "ta")} – அந்தர்தசை (புக்தி) பிரிவுகள்`
                                : `${formatGraha(d.lord, "en")} – Antardasha Sub-Periods`}
                            </p>
                            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
                              {d.antardashas.map((a) => (
                                <div
                                  key={`${a.lord}-${a.startIso}`}
                                  className={`rounded-xl border px-3 py-2 text-xs ${
                                    a.isActive
                                      ? "border-yellow-500 bg-yellow-100 text-blue-950 shadow-sm"
                                      : "border-blue-200 bg-white text-slate-800"
                                  }`}
                                >
                                  <div className="font-bold text-blue-950">
                                    {formatGraha(a.lord, locale)}
                                  </div>
                                  <div className="mt-0.5 font-mono text-[10px] text-slate-600">
                                    {a.startIso} – {a.endIso}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </RevealSection>
    </div>
  );
}
