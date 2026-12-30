"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, X } from "lucide-react";
import { DEITY_MANIFEST } from "@/lib/astro/deityAssets";
import {
  DIGNITY_LABELS,
  formatNakshatra,
  formatRashi,
  HOUSE_NAMES,
  RASHI_ORDER,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";

interface GrahaDrawerProps {
  planet: PlanetPosition | null;
  chart?: ChartPayload | null;
  locale: AstroLocale;
  transitNote?: string;
  onAskAboutGraha?: (graha: GrahaKey) => void;
  onClose: () => void;
}

export function GrahaDrawer({
  planet,
  chart,
  locale,
  transitNote,
  onAskAboutGraha,
  onClose,
}: GrahaDrawerProps) {
  const [mode, setMode] = useState<"natal" | "gochara">("natal");

  useEffect(() => {
    if (!planet) return;
    setMode("natal");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [planet, onClose]);

  const asset = planet ? DEITY_MANIFEST[planet.graha] : null;
  const transitPlanet =
    planet && chart
      ? chart.transits.positions.find((p) => p.graha === planet.graha)
      : undefined;
  const activePlanet =
    planet && mode === "gochara" && transitPlanet ? transitPlanet : planet;

  return (
    <AnimatePresence>
      {planet && asset && activePlanet && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${asset.labelEn} details`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-blue-950/55 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 290, damping: 32 }}
            className="h-full w-full max-w-md overflow-y-auto border-l-4 border-yellow-400 bg-white p-5 text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
                  {locale === "ta" ? "கிரக ஆய்வு" : "Sacred Graha Inspection"}
                </p>
                <h2 className="text-xl font-extrabold text-blue-950">
                  {locale === "ta"
                    ? `${asset.labelTa} · ${asset.labelEn}`
                    : `${asset.labelEn} · ${asset.labelTa}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="rounded-lg border border-blue-200 bg-blue-50 p-1.5 text-blue-900 hover:bg-yellow-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Full temple-arch portrait guaranteed non-shrinking */}
            <div className="mt-4 shrink-0 overflow-hidden rounded-2xl border-2 border-yellow-400 bg-blue-950 p-2 shadow-lg">
              <img
                src={asset.src}
                alt={locale === "ta" ? asset.altTa : asset.altEn}
                className="mx-auto block aspect-[3/4] max-h-[430px] w-full rounded-xl object-contain"
              />
            </div>

            {transitPlanet && (
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-blue-200 bg-blue-50 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setMode("natal")}
                  className={`rounded-lg py-1.5 font-bold transition ${
                    mode === "natal"
                      ? "bg-blue-700 text-white shadow-sm ring-1 ring-yellow-300"
                      : "text-blue-900 hover:bg-white"
                  }`}
                >
                  {locale === "ta" ? "ஜென்ம நிலை (Natal)" : "Natal Placement"}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("gochara")}
                  className={`rounded-lg py-1.5 font-bold transition ${
                    mode === "gochara"
                      ? "bg-yellow-400 text-blue-950 shadow-sm"
                      : "text-blue-900 hover:bg-white"
                  }`}
                >
                  {locale === "ta"
                    ? "கோச்சார நிலை (Transit)"
                    : "Gochara (Transit)"}
                </button>
              </div>
            )}

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                <dt className="text-[11px] font-semibold text-blue-700">
                  {locale === "ta" ? "ராசி & பாவகம்" : "Rashi & House"}
                </dt>
                <dd className="mt-0.5 font-bold text-blue-950">
                  {formatRashi(activePlanet.rashi, locale)}
                </dd>
                <dd className="text-xs text-slate-600">
                  {HOUSE_NAMES[activePlanet.house]?.[locale] ??
                    `House ${activePlanet.house}`}
                </dd>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                <dt className="text-[11px] font-semibold text-blue-700">
                  {locale === "ta" ? "பாகை (Degree)" : "Sidereal Longitude"}
                </dt>
                <dd className="mt-0.5 font-bold text-blue-950">
                  {activePlanet.degreeInSign.toFixed(2)}°
                </dd>
                <dd className="text-xs text-slate-600">
                  {activePlanet.siderealLongitude.toFixed(2)}°{" "}
                  {locale === "ta" ? "மொத்தம்" : "abs"}
                </dd>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                <dt className="text-[11px] font-semibold text-blue-700">
                  {locale === "ta"
                    ? "நட்சத்திரம் & பாதம்"
                    : "Nakshatra & Pada"}
                </dt>
                <dd className="mt-0.5 font-bold text-blue-950">
                  {formatNakshatra(activePlanet.nakshatra, locale)}
                </dd>
                <dd className="text-xs text-slate-600">
                  {locale === "ta"
                    ? `பாதம் ${activePlanet.pada}`
                    : `Pada ${activePlanet.pada}`}
                </dd>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                <dt className="text-[11px] font-semibold text-blue-700">
                  {locale === "ta" ? "நிலை & பலம்" : "Dignity & Motion"}
                </dt>
                <dd className="mt-0.5 font-bold text-blue-950">
                  {DIGNITY_LABELS[activePlanet.dignity][locale]}
                </dd>
                <dd className="text-xs text-slate-600">
                  {activePlanet.isRetrograde
                    ? locale === "ta"
                      ? "வக்ரம் (Retrograde)"
                      : "Vakri (Retrograde)"
                    : locale === "ta"
                      ? "நேர்கதி (Direct)"
                      : "Direct"}
                  {activePlanet.isCombust
                    ? locale === "ta"
                      ? " · அஸ்தங்கம்"
                      : " · Combust"
                    : ""}
                </dd>
              </div>
            </dl>

            <div className="mt-3 space-y-2 rounded-xl border border-blue-200 bg-white p-3.5 text-xs shadow-sm">
              <div>
                <span className="text-slate-500">
                  {locale === "ta" ? "வாகனம்: " : "Sacred Vahana: "}
                </span>
                <span className="font-bold text-blue-950">
                  {locale === "ta" ? asset.vahanaTa : asset.vahanaEn}
                </span>
              </div>
              <div>
                <span className="text-slate-500">
                  {locale === "ta" ? "நவாம்சம் (D9): " : "Navamsha (D9): "}
                </span>
                <span className="font-bold text-blue-800">
                  {formatRashi(activePlanet.navamshaRashi, locale)}
                </span>
              </div>
              <div>
                <span className="text-slate-500">
                  {locale === "ta"
                    ? "கிரக பார்வைகள் (Drishti): "
                    : "Graha Parvai (Aspects): "}
                </span>
                <span className="font-semibold text-slate-800">
                  {(() => {
                    const offsets =
                      activePlanet.graha === "mars"
                        ? [4, 7, 8]
                        : activePlanet.graha === "jupiter" ||
                            activePlanet.graha === "rahu" ||
                            activePlanet.graha === "ketu"
                          ? [5, 7, 9]
                          : activePlanet.graha === "saturn"
                            ? [3, 7, 10]
                            : [7];
                    const baseIdx = RASHI_ORDER.indexOf(activePlanet.rashi);
                    return offsets
                      .map((off) => {
                        const targetHouse =
                          ((activePlanet.house + off - 2) % 12) + 1;
                        const targetSign = RASHI_ORDER[(baseIdx + off - 1) % 12];
                        return `H${targetHouse} (${formatRashi(targetSign, locale).split("(")[0].trim()})`;
                      })
                      .join(" · ");
                  })()}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-xl border-2 border-yellow-400 bg-yellow-50/80 p-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-950">
                {locale === "ta"
                  ? "கோச்சார & தசை குறிப்பு"
                  : "Transit & Dasha Context"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {transitNote ??
                  (locale === "ta"
                    ? `${asset.labelTa} ${mode === "gochara" ? "தற்போதைய கோச்சாரத்தில்" : "ஜென்ம ஜாதகத்தில்"} ${formatRashi(activePlanet.rashi, "ta")} ராசியில் (${HOUSE_NAMES[activePlanet.house]?.ta}) நின்று பலன்களை வழிநடத்துகிறார்.`
                    : `${asset.labelEn} in ${mode === "gochara" ? "current transit" : "natal chart"} occupies ${formatRashi(activePlanet.rashi, "en")} (${HOUSE_NAMES[activePlanet.house]?.en}), shaping this domain's pacing and priorities.`)}
              </p>
            </div>

            {onAskAboutGraha && (
              <button
                type="button"
                onClick={() => onAskAboutGraha(planet.graha)}
                className="btn-blue mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
              >
                <MessageSquare className="h-4 w-4 text-yellow-300" />
                <span>
                  {locale === "ta"
                    ? "இந்த கிரகம் பற்றி கேட்க"
                    : "Ask Astro Assist about this Graha"}
                </span>
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
