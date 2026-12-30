"use client";

import React from "react";
import {
  ArrowRight,
  HeartHandshake,
  Landmark,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DEITY_MANIFEST } from "@/lib/astro/deityAssets";
import {
  formatGraha,
  formatRashi,
  SADE_SATI_LABELS,
} from "@/lib/astro/i18n";
import { RASHI_KOVILS } from "@/lib/astro/kovilData";
import type { AstroLocale } from "@/lib/astro/locale";
import { deriveLuckyFactors } from "@/lib/astro/luckyDerivation";
import { evaluateMarriageIndicators } from "@/lib/astro/marriageRules";
import type { ChartPayload } from "@/lib/astro/types";
import { RevealSection } from "@/components/ui/MotionPrimitives";

interface RemediesYogasPanelProps {
  chart: ChartPayload;
  locale: AstroLocale;
  onNavigateTab?: (tab: "kovils" | "marriage") => void;
}

export function RemediesYogasPanel({
  chart,
  locale,
  onNavigateTab,
}: RemediesYogasPanelProps) {
  const lucky = deriveLuckyFactors(chart, locale);
  const sadeLabel = SADE_SATI_LABELS[chart.transits.sadeSatiStatus][locale];
  const marriage = evaluateMarriageIndicators(chart);
  const templeAsset = DEITY_MANIFEST.sacred_temple;
  const rashiKovil = RASHI_KOVILS[chart.core.rashi.name];

  return (
    <div className="space-y-6">
      <RevealSection>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="temple-card rounded-2xl border-t-4 border-t-blue-700 p-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
              {locale === "ta" ? "ஏழரைச் சனி நிலை" : "SADE SATI (7.5 SHANI)"}
            </p>
            <h3 className="mt-1.5 text-base font-extrabold text-blue-950">
              {sadeLabel}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {locale === "ta"
                ? `${formatRashi(chart.core.rashi.name, "ta")} சந்திர ராசியிலிருந்து கோச்சார சனியின் நிலையை அடிப்படையாகக் கொண்டு கணிக்கப்பட்டது.`
                : `Calculated deterministically from transit Saturn relative to your natal Moon in ${formatRashi(chart.core.rashi.name, "en")}.`}
            </p>
          </div>

          <div className="temple-card rounded-2xl border-t-4 border-t-yellow-400 p-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
              {locale === "ta" ? "செவ்வாய் தோஷ ஆய்வு" : "MANGLIK / KUJA CHECK"}
            </p>
            <h3 className="mt-1.5 text-base font-extrabold text-blue-950">
              {chart.flags.manglik
                ? locale === "ta"
                  ? "செவ்வாய் 1/2/4/7/8/12-ல் உள்ளது"
                  : "Mars in 1/2/4/7/8/12 from Lagna"
                : locale === "ta"
                  ? "செவ்வாய் தோஷம் இல்லை"
                  : "No Manglik Placement"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {locale === "ta"
                ? "லக்னத்திலிருந்து செவ்வாய் பாவக அடிப்படையில் சரிபார்க்கப்பட்டது; பொருத்தத்திற்கு நவாம்சம் மற்றும் சுப பார்வைகளையும் பார்க்க வேண்டும்."
                : "Checked from Lagna house position; traditional compatibility also evaluates Navamsha (D9) and benefic aspects."}
            </p>
          </div>

          <div className="temple-card rounded-2xl border-t-4 border-t-blue-900 p-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
              {locale === "ta" ? "கால சர்ப்ப ஆய்வு" : "KAAL SARPA AXIS CHECK"}
            </p>
            <h3 className="mt-1.5 text-base font-extrabold text-blue-950">
              {chart.flags.kaalSarpa
                ? locale === "ta"
                  ? "ராகு–கேது அச்சுக்குள் கிரகங்கள்"
                  : "Planets Bounded on One Hemicycle"
                : locale === "ta"
                  ? "கால சர்ப்ப யோகம் இல்லை"
                  : "No Full Kaal Sarpa Axis"}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {locale === "ta"
                ? "சூரியன் முதல் சனி வரையிலான ஏழு கிரகங்களும் ராகு–கேது அச்சுக்கு ஒரு பக்கத்தில் உள்ளனவா எனச் சரிபார்க்கப்பட்டது."
                : "Verified across all seven visible planets against the True/Mean Rahu–Ketu nodal axis."}
            </p>
          </div>
        </div>
      </RevealSection>

      {/* Marriage Age & 7th House Quick Card */}
      <RevealSection delay={0.04}>
        <section className="temple-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-blue-950">
              <HeartHandshake className="h-5 w-5 text-blue-700" />
              <h3 className="text-base font-bold">
                {locale === "ta"
                  ? `திருமண வயது (${marriage.likelyAgeRangeTa}) & 7-ம் வீடு`
                  : `Marriage Age (${marriage.likelyAgeRangeEn}) & 7th House`}
              </h3>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab("marriage")}
                className="btn-blue inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
              >
                <span>
                  {locale === "ta" ? "முழு திருமண ஆய்வு" : "Full Marriage Analysis"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-yellow-300" />
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <p className="font-semibold text-blue-700">
                {locale === "ta" ? "7-ம் வீடு (களத்திர ஸ்தானம்)" : "7th House Sign"}
              </p>
              <p className="mt-1 font-bold text-blue-950">
                {formatRashi(marriage.seventhHouseRashi, locale)}
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <p className="font-semibold text-blue-700">
                {locale === "ta" ? "7-ம் வீட்டு அதிபதி நிலை" : "7th Lord Placement"}
              </p>
              <p className="mt-1 font-bold text-blue-950">
                {formatGraha(marriage.seventhLord, locale)} →{" "}
                {marriage.seventhLordPlacement
                  ? `${formatRashi(marriage.seventhLordPlacement.rashi, locale)} (H${marriage.seventhLordPlacement.house})`
                  : "—"}
              </p>
            </div>
            <div className="rounded-xl border border-yellow-400 bg-yellow-50/80 p-3.5">
              <p className="font-semibold text-blue-900">
                {locale === "ta"
                  ? "பாரம்பரிய இணக்க ராசிகள்"
                  : "Candidate Partner Rashis"}
              </p>
              <p className="mt-1 font-bold text-blue-950">
                {marriage.candidatePartnerRashis
                  .map((r) => formatRashi(r.rashi, locale))
                  .join(" · ")}
              </p>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Traditional Alignment Guide */}
      <RevealSection delay={0.05}>
        <section className="temple-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-blue-950">
            <Sparkles className="h-5 w-5 text-yellow-600" />
            <h3 className="text-base font-bold">
              {locale === "ta"
                ? "பாரம்பரிய வழிபாடு & பரிந்துரைகள்"
                : "Traditional Remedies & Alignment Guide"}
            </h3>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {lucky.factors
              .filter((f) => f.key !== "numbers")
              .map((f) => (
                <div
                  key={f.key}
                  className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5"
                >
                  <p className="font-semibold text-blue-700">
                    {locale === "ta" ? f.titleTa : f.titleEn}
                  </p>
                  <p className="mt-1 font-bold text-blue-950">
                    {locale === "ta" ? f.valueTa : f.valueEn}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700">
                    {locale === "ta" ? f.howItCameTa : f.howItCameEn}
                  </p>
                </div>
              ))}
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-blue-700" />
            <span>
              {locale === "ta"
                ? "குறிப்பு: இவை பாரம்பரிய ஆன்மீக மற்றும் சிந்தனை வழிகாட்டுதல்களே; மருத்துவ அல்லது நிதி ஆலோசனை அல்ல."
                : "Labeled strictly as traditional cultural guidance for reflection; not medical, legal, or financial advice."}
            </span>
          </p>
        </section>
      </RevealSection>

      {/* Properly Written Dwadasha Kiragangal & Sacred Kovil Tharisanam Cards */}
      <RevealSection delay={0.06}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="temple-card flex flex-col overflow-hidden rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold uppercase tracking-wider text-blue-950">
                {locale === "ta"
                  ? "துவாதச கிரகங்கள் (9 நவக்கிரகம் + 3 வான்பொருள்)"
                  : "Dwadasha Kiragangal (12 Celestial Bodies)"}
              </p>
            </div>
            <div className="overflow-hidden rounded-xl border-2 border-yellow-400 bg-blue-950">
              <img
                src="/assets/grahas/twelve-grahas.webp"
                alt={
                  locale === "ta"
                    ? "துவாதச கிரகங்கள்"
                    : "The Twelve Celestial Bodies and Grahas"
                }
                className="aspect-video w-full object-contain"
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-700">
              {locale === "ta"
                ? "வேத ஜோதிடக் கணிப்புகளுக்கு 9 நவக்கிரகங்களே (சூரியன் முதல் கேது வரை) ஆதாரம். பூமி, வருணன் (நெப்டியூன்), இந்திரன் (யுரேனஸ்) ஆகிய மூன்றும் நவீன வானியல் ஒப்பீட்டிற்காகச் சேர்க்கப்பட்டுள்ளன."
                : "Vedic Dasha and chart calculations strictly use the 9 Navagrahas (Surya to Ketu). Prithvi (Earth), Varuna (Neptune), and Indra (Uranus) are shown for modern astronomical reference."}
            </p>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab("kovils")}
                className="btn-blue mt-auto inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold mt-4"
              >
                <span>
                  {locale === "ta"
                    ? "12 கிரக விளக்கம் முழுமையாகக் காண்க"
                    : "Explore All 12 Grahas Explained"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-yellow-300" />
              </button>
            )}
          </div>

          <div className="temple-card flex flex-col overflow-hidden rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2 text-blue-950">
              <Landmark className="h-4 w-4 text-blue-700" />
              <p className="text-sm font-extrabold uppercase tracking-wider">
                {locale === "ta" ? templeAsset.labelTa : templeAsset.labelEn}
              </p>
            </div>
            <div className="overflow-hidden rounded-xl border-2 border-yellow-400 bg-blue-950">
              <img
                src={templeAsset.src}
                alt={locale === "ta" ? templeAsset.altTa : templeAsset.altEn}
                className="aspect-video w-full object-cover"
              />
            </div>
            <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs">
              <p className="font-bold text-blue-950">
                {locale === "ta"
                  ? `உங்கள் ராசி (${formatRashi(chart.core.rashi.name, "ta")}) முதன்மைக் கோவில்:`
                  : `Your Rashi (${formatRashi(chart.core.rashi.name, "en")}) Primary Temple:`}
              </p>
              <p className="mt-0.5 font-semibold text-blue-800">
                {locale === "ta"
                  ? rashiKovil.primaryTempleTa
                  : rashiKovil.primaryTempleEn}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-blue-700" />
                <span>
                  {locale === "ta"
                    ? `${rashiKovil.locationTa} (${rashiKovil.districtTa})`
                    : `${rashiKovil.locationEn} · ${rashiKovil.districtEn}`}
                </span>
              </p>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab("kovils")}
                className="btn-blue mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                <span>
                  {locale === "ta"
                    ? "12 ராசி கோவில்கள் & நவக்கிரக ஸ்தலங்கள் காண்க"
                    : "Open All 12 Rashi Temples & Locations"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-yellow-300" />
              </button>
            )}
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
