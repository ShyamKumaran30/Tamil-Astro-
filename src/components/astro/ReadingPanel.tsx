"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Hourglass,
  ShieldAlert,
  Sun,
} from "lucide-react";
import type { AstroLocale } from "@/lib/astro/locale";
import type { DeliveredReading } from "@/lib/astro/deliverReading";
import { format12HourTime } from "@/lib/astro/timeFormat";
import type { ChartPayload, MuhurtaWindow } from "@/lib/astro/types";
import { RevealSection } from "@/components/ui/MotionPrimitives";

interface ReadingPanelProps {
  chart: ChartPayload;
  reading: DeliveredReading | null;
  locale: AstroLocale;
  showDebugSource?: boolean;
}

const SEVERITY_STYLES: Record<"info" | "caution" | "high_caution", string> = {
  info: "border-blue-300 bg-blue-50 text-blue-900",
  caution: "border-yellow-500 bg-yellow-100 text-blue-950",
  high_caution: "border-yellow-600 bg-yellow-200 text-blue-950 font-bold",
};

export function ReadingPanel({
  chart,
  reading,
  locale,
  showDebugSource = false,
}: ReadingPanelProps) {
  const shubhaWindows: MuhurtaWindow[] = chart.panchang.windows.filter(
    (w) => w.kind === "shubha"
  );
  const ashubhaWindows: MuhurtaWindow[] = chart.panchang.windows.filter(
    (w) => w.kind === "ashubha"
  );

  return (
    <div className="space-y-6">
      <RevealSection>
        <section className="temple-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
                {locale === "ta"
                  ? "பஞ்சாங்கம் & இன்றைய முகூர்த்த நேரங்கள்"
                  : "CELESTIAL TIMINGS & DAILY MUHURTA"}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-blue-950">
                {reading?.headline ??
                  (locale === "ta"
                    ? "இன்றைய சுப மற்றும் அசுப நேரங்கள்"
                    : "Today's Shubha & Ashubha Kaal")}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-yellow-500 bg-yellow-300 px-3 py-1 font-bold text-blue-950">
                {locale === "ta"
                  ? `நற்பலன் மதிப்பீடு: ${chart.panchang.auspiciousnessScore}%`
                  : `Auspiciousness Rating: ${chart.panchang.auspiciousnessScore}%`}
              </span>
              {showDebugSource && reading && (
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 font-mono text-[11px] text-blue-800">
                  {reading.source}
                </span>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-slate-700">
            <span>
              📅 {chart.panchang.dateLocal} ·{" "}
              {locale === "ta" ? chart.panchang.varaTa : chart.panchang.varaEn}
            </span>
            <span>
              🌅 {locale === "ta" ? "உதயம்" : "Sunrise"}:{" "}
              {format12HourTime(chart.panchang.sunriseLocal)} · 🌇{" "}
              {locale === "ta" ? "அஸ்தமனம்" : "Sunset"}:{" "}
              {format12HourTime(chart.panchang.sunsetLocal)}
            </span>
            <span>
              🌙 {locale === "ta" ? "திதி" : "Tithi"}:{" "}
              {locale === "ta" ? chart.panchang.tithiTa : chart.panchang.tithi}
            </span>
            <span>
              ✨ {locale === "ta" ? "யோகம்" : "Yoga"}:{" "}
              {locale === "ta" ? chart.panchang.yogaTa : chart.panchang.yoga}
            </span>
          </div>

          {reading?.alerts && reading.alerts.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {reading.alerts.map((alert) => (
                <span
                  key={alert.code}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    SEVERITY_STYLES[alert.severity]
                  }`}
                >
                  {locale === "ta" ? alert.titleTa : alert.titleEn}
                </span>
              ))}
            </div>
          )}

          {reading && (
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {reading.summary}
            </p>
          )}
        </section>
      </RevealSection>

      {/* Dual Columns: SHUBHA KAAL (Royal Blue & White) vs ASHUBHA KAAL (Yellow Caution & Navy) */}
      <RevealSection delay={0.05}>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="overflow-hidden rounded-2xl border-2 border-blue-600 bg-white shadow-lg">
            <div className="flex items-center gap-2.5 bg-blue-800 px-5 py-3.5 text-white">
              <Sun className="h-5 w-5 text-yellow-300" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-yellow-300">
                {locale === "ta"
                  ? "சுப காலம் • நன்மை தரும் நேரங்கள்"
                  : "SHUBHA KAAL • FAVOURABLE TIMES"}
              </h3>
            </div>

            <div className="space-y-3 p-5">
              {shubhaWindows.map((win) => (
                <div
                  key={win.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="shrink-0 sm:w-44">
                    <p className="text-xs font-bold uppercase tracking-wide text-blue-950">
                      {locale === "ta" ? win.labelTa : win.label}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold text-blue-700">
                      {format12HourTime(win.startLocal)} –{" "}
                      {format12HourTime(win.endLocal)}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {locale === "ta" ? win.descriptionTa : win.descriptionEn}
                  </p>
                </div>
              ))}

              <div className="mt-4 flex gap-3 rounded-xl border border-yellow-400 bg-yellow-50 p-4">
                <Flame className="mt-0.5 h-6 w-6 shrink-0 text-yellow-600" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-950">
                    {locale === "ta"
                      ? "நல்ல நேரத்திற்கான செய்தி"
                      : "MESSAGE FOR GOOD TIMES"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {reading?.goodTimeNarrative}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border-2 border-yellow-500 bg-white shadow-lg">
            <div className="flex items-center gap-2.5 bg-yellow-400 px-5 py-3.5 text-blue-950">
              <AlertTriangle className="h-5 w-5 text-blue-900" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-950">
                {locale === "ta"
                  ? "அசுப காலம் • எச்சரிக்கை நேரங்கள்"
                  : "ASHUBHA KAAL • CAUTIONARY TIMES"}
              </h3>
            </div>

            <div className="space-y-3 p-5">
              {ashubhaWindows.map((win) => (
                <div
                  key={win.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-yellow-300 bg-yellow-50/70 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="shrink-0 sm:w-44">
                    <p className="text-xs font-bold uppercase tracking-wide text-blue-950">
                      {locale === "ta" ? win.labelTa : win.label}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold text-blue-900">
                      {format12HourTime(win.startLocal)} –{" "}
                      {format12HourTime(win.endLocal)}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {locale === "ta" ? win.descriptionTa : win.descriptionEn}
                  </p>
                </div>
              ))}

              <div className="mt-4 flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                <Hourglass className="mt-0.5 h-6 w-6 shrink-0 text-blue-800" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-950">
                    {locale === "ta"
                      ? "எச்சரிக்கை நேரத்திற்கான செய்தி"
                      : "MESSAGE FOR CAUTIONARY TIMES"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {reading?.cautionaryNarrative}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </RevealSection>

      {reading && (
        <RevealSection delay={0.07}>
          <section className="temple-card rounded-2xl p-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-900">
                  <CheckCircle2 className="h-4 w-4 text-blue-700" />
                  <span>
                    {locale === "ta" ? "செய்ய வேண்டியவை" : "What to Do"}
                  </span>
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-800 sm:text-sm">
                  {reading.actionChecklist.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-yellow-400 bg-yellow-50/80 p-4">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-950">
                  <ShieldAlert className="h-4 w-4 text-yellow-600" />
                  <span>
                    {locale === "ta"
                      ? "தவிர்க்க வேண்டியவை / கவனக்குறிப்பு"
                      : "What to Defer / Guardrails"}
                  </span>
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-800 sm:text-sm">
                  {reading.avoidChecklist.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-4 border-t border-blue-100 pt-3 text-xs text-slate-600">
              {reading.disclaimer}
            </p>
          </section>
        </RevealSection>
      )}
    </div>
  );
}
