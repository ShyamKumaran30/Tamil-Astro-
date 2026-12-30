"use client";

import React from "react";
import {
  Calendar,
  Clock,
  Compass,
  Crown,
  Flame,
  Gem,
  Hash,
  HeartHandshake,
  Landmark,
  Palette,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";
import { generateChartPredictions } from "@/lib/astro/chartPredictions";
import { DEITY_MANIFEST, RASHI_ASSETS } from "@/lib/astro/deityAssets";
import {
  formatGraha,
  formatNakshatra,
  formatRashi,
  RASHI_META,
} from "@/lib/astro/i18n";
import { RASHI_KOVILS } from "@/lib/astro/kovilData";
import type { AstroLocale } from "@/lib/astro/locale";
import { deriveLuckyFactors } from "@/lib/astro/luckyDerivation";
import { evaluateMarriageIndicators } from "@/lib/astro/marriageRules";
import type { ChartPayload, PlanetPosition } from "@/lib/astro/types";
import { SouthIndianKundali } from "@/components/astro/SouthIndianKundali";
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

interface OverviewSectionProps {
  chart: ChartPayload;
  locale: AstroLocale;
  onSelectGraha: (planet: PlanetPosition) => void;
  onNavigateTab: (
    tab:
      | "kundali"
      | "dasha"
      | "planets"
      | "marriage"
      | "muhurta"
      | "kovils"
      | "remedies"
  ) => void;
}

export function OverviewSection({
  chart,
  locale,
  onSelectGraha,
  onNavigateTab,
}: OverviewSectionProps) {
  const moonRashi = chart.core.rashi.name;
  const lagnaRashi = chart.core.lagna.rashi;
  const rashiMeta = RASHI_META[moonRashi];
  const rashiLordKey = chart.core.rashi.lord;
  const lordAsset = DEITY_MANIFEST[rashiLordKey];
  const lordPlanet =
    chart.planets.find((p) => p.graha === rashiLordKey) ?? chart.planets[0];

  const activeDasha = chart.dashas.find((d) => d.isActive) ?? chart.dashas[0];
  const activeAntar = activeDasha?.antardashas?.find((a) => a.isActive);

  const lucky = deriveLuckyFactors(chart, locale);
  const marriage = evaluateMarriageIndicators(chart);
  const predictions = generateChartPredictions(chart, locale);
  const rashiKovil = RASHI_KOVILS[moonRashi];

  const luckyIconMap = {
    numbers: Hash,
    colors: Palette,
    gemstone: Gem,
    deity: Crown,
    days: Calendar,
  };

  const baseParameters = [
    {
      icon: Compass,
      label: locale === "ta" ? "லக்னம் (ASCENDANT)" : "LAGNA (ASCENDANT)",
      value: formatRashi(lagnaRashi, locale),
      significance:
        locale === "ta"
          ? `அதிபதி: ${formatGraha(chart.core.lagna.lord, "ta")} · ${chart.core.lagna.degreeInSign.toFixed(2)}° · D9: ${formatRashi(chart.core.lagna.navamshaRashi, "ta")}`
          : `Lord: ${formatGraha(chart.core.lagna.lord, "en")} · ${chart.core.lagna.degreeInSign.toFixed(2)}° · D9: ${formatRashi(chart.core.lagna.navamshaRashi, "en")}`,
    },
    {
      icon: Star,
      label:
        locale === "ta" ? "சந்திர ராசி (MOON SIGN)" : "CHANDRA RASHI (MOON SIGN)",
      value: formatRashi(moonRashi, locale),
      significance:
        locale === "ta"
          ? `ராசி அதிபதி: ${formatGraha(rashiLordKey, "ta")} · ${chart.core.rashi.degreeInSign.toFixed(2)}°`
          : `Lord: ${formatGraha(rashiLordKey, "en")} · ${chart.core.rashi.degreeInSign.toFixed(2)}°`,
    },
    {
      icon: Sparkles,
      label: locale === "ta" ? "நட்சத்திரம் (STAR)" : "NAKSHATRA (STAR)",
      value: `${formatNakshatra(chart.core.nakshatra.name, locale)} — ${
        locale === "ta"
          ? `பாதம் ${chart.core.nakshatra.pada}`
          : `Pada ${chart.core.nakshatra.pada}`
      }`,
      significance:
        locale === "ta"
          ? `நட்சத்திர அதிபதி: ${formatGraha(chart.core.nakshatra.lord, "ta")}`
          : `Star Lord: ${formatGraha(chart.core.nakshatra.lord, "en")} · Janma Tara`,
    },
    {
      icon: Sun,
      label:
        locale === "ta" ? "சூரிய ராசி (SUN SIGN)" : "SURYA RASHI (SUN SIGN)",
      value: formatRashi(chart.core.suryaRashi.name, locale),
      significance:
        locale === "ta"
          ? `${formatNakshatra(chart.core.suryaRashi.nakshatra, "ta")} · ஆன்ம பலம்`
          : `${formatNakshatra(chart.core.suryaRashi.nakshatra, "en")} · Soul Nature`,
    },
    {
      icon: Clock,
      label: locale === "ta" ? "நடப்பு மகாதசை" : "CURRENT MAHADASHA",
      value: activeDasha
        ? `${formatGraha(activeDasha.lord, locale)} (${activeDasha.startIso.slice(0, 4)}–${activeDasha.endIso.slice(0, 4)})`
        : "—",
      significance: activeAntar
        ? locale === "ta"
          ? `நடப்பு புக்தி: ${formatGraha(activeAntar.lord, "ta")} (${activeAntar.startIso} → ${activeAntar.endIso})${chart.core.dashaBalanceAtBirth ? ` · திசை இருப்பு: ${chart.core.dashaBalanceAtBirth.years}வ ${chart.core.dashaBalanceAtBirth.months}மா ${chart.core.dashaBalanceAtBirth.days}நா` : ""}`
          : `Active Antardasha: ${formatGraha(activeAntar.lord, "en")} (${activeAntar.startIso} → ${activeAntar.endIso})${chart.core.dashaBalanceAtBirth ? ` · Birth Balance: ${chart.core.dashaBalanceAtBirth.years}y ${chart.core.dashaBalanceAtBirth.months}m ${chart.core.dashaBalanceAtBirth.days}d` : ""}`
        : "",
    },
    ...(chart.core.birthPanchang
      ? [
          {
            icon: Calendar,
            label:
              locale === "ta" ? "பிறப்பு பஞ்சாங்கம்" : "BIRTH PANCHANGAM",
            value:
              locale === "ta"
                ? `${chart.core.birthPanchang.tamilMonthTa} · ${chart.core.birthPanchang.varaTa}`
                : `${chart.core.birthPanchang.tamilMonthEn} · ${chart.core.birthPanchang.varaEn}`,
            significance:
              locale === "ta"
                ? `திதி: ${chart.core.birthPanchang.tithiTa} · யோகம்: ${chart.core.birthPanchang.yogaTa} · கரணம்: ${chart.core.birthPanchang.karanaTa}`
                : `Tithi: ${chart.core.birthPanchang.tithiEn} · Yoga: ${chart.core.birthPanchang.yogaEn} · Karana: ${chart.core.birthPanchang.karanaEn}`,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <RevealSection>
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Rashi Card + Ruling Planet Deity Card */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <div className="temple-card overflow-hidden rounded-2xl p-4">
              <p className="text-center text-[11px] font-bold uppercase tracking-widest text-blue-700">
                {locale === "ta"
                  ? "உங்கள் சந்திர ராசி"
                  : "YOUR RASHI (MOON SIGN)"}
              </p>
              <div className="mt-3 overflow-hidden rounded-xl border-2 border-yellow-400 bg-blue-950 p-1 shadow-md">
                <img
                  src={RASHI_ASSETS[moonRashi]}
                  alt={formatRashi(moonRashi, locale)}
                  className="aspect-square w-full rounded-lg object-contain"
                />
              </div>
              <div className="mt-3 text-center">
                <h3 className="text-lg font-extrabold text-blue-950">
                  {formatRashi(moonRashi, locale)}
                </h3>
                <p className="mt-1 text-xs text-slate-700">
                  {locale === "ta"
                    ? `${rashiMeta.symbolTa} · தத்துவம்: ${rashiMeta.elementTa}`
                    : `Symbol: ${rashiMeta.symbolEn} · Element: ${rashiMeta.elementEn}`}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-blue-700">
                  {locale === "ta"
                    ? `ராசி அதிபதி: ${formatGraha(rashiLordKey, "ta")}`
                    : `Rashi Lord: ${formatGraha(rashiLordKey, "en")}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectGraha(lordPlanet)}
              className="temple-card group overflow-hidden rounded-2xl p-4 text-left"
            >
              <p className="text-center text-[11px] font-bold uppercase tracking-widest text-blue-700">
                {locale === "ta"
                  ? "ராசி அதிபதி (கிரகம்)"
                  : "RULING PLANET (LORD)"}
              </p>
              <div className="mt-3 flex items-center gap-4">
                <div className="w-28 shrink-0 overflow-hidden rounded-xl border-2 border-yellow-400 bg-blue-950 p-1 shadow-md">
                  <img
                    src={lordAsset.thumbSrc ?? lordAsset.src}
                    alt={locale === "ta" ? lordAsset.altTa : lordAsset.altEn}
                    className="aspect-[3/4] w-full rounded-lg object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-blue-950">
                    {locale === "ta" ? lordAsset.labelTa : lordAsset.labelEn}
                  </h3>
                  <p className="text-xs font-medium text-blue-700">
                    {locale === "ta" ? lordAsset.labelEn : lordAsset.labelTa}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {locale === "ta" ? rashiMeta.traitsTa : rashiMeta.traitsEn}
                  </p>
                  <span className="mt-2 inline-block text-[11px] font-bold text-blue-700 group-hover:underline">
                    {locale === "ta"
                      ? "முழு திருவுருவம் காண்க →"
                      : "Inspect Deity & Transit →"}
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Right Column: Astrological Parameter Table + Derived Lucky Factors */}
          <div className="temple-card overflow-hidden rounded-2xl lg:col-span-8">
            <div className="border-b border-blue-200 bg-blue-900 px-5 py-3.5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-yellow-300">
                {locale === "ta"
                  ? "ஜாதக விவரங்கள் & அதிர்ஷ்ட காரணிகள் (கணிப்பு விளக்கத்துடன்)"
                  : "Astrological Parameters & Derived Lucky Factors (With Proof)"}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-blue-200 bg-blue-50 text-[11px] uppercase tracking-wider text-blue-900">
                    <th className="px-5 py-3">
                      {locale === "ta" ? "ஜாதகக் கூறு" : "Parameter"}
                    </th>
                    <th className="px-4 py-3">
                      {locale === "ta"
                        ? "மதிப்பு / விவரம்"
                        : "Calculated Value"}
                    </th>
                    <th className="px-5 py-3">
                      {locale === "ta"
                        ? "எவ்வாறு கணிக்கப்பட்டது / முக்கியத்துவம்"
                        : "How It Was Derived / Significance"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-100 bg-white">
                  {baseParameters.map((row) => {
                    const Icon = row.icon;
                    return (
                      <tr
                        key={row.label}
                        className="transition-colors hover:bg-blue-50/60"
                      >
                        <td className="px-5 py-3 font-semibold text-blue-950">
                          <span className="flex items-center gap-2.5 text-xs">
                            <Icon className="h-4 w-4 shrink-0 text-blue-700" />
                            <span>{row.label}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-blue-900">
                          {row.value}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-700">
                          {row.significance}
                        </td>
                      </tr>
                    );
                  })}

                  {lucky.factors.map((f) => {
                    const Icon = luckyIconMap[f.key];
                    return (
                      <tr
                        key={f.key}
                        className="bg-yellow-50/60 transition-colors hover:bg-yellow-100/70"
                      >
                        <td className="px-5 py-3 font-semibold text-blue-950">
                          <span className="flex items-center gap-2.5 text-xs">
                            <Icon className="h-4 w-4 shrink-0 text-yellow-600" />
                            <span>
                              {locale === "ta" ? f.titleTa : f.titleEn}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-blue-950">
                          <div className="flex flex-wrap items-center gap-2">
                            <span>
                              {locale === "ta" ? f.valueTa : f.valueEn}
                            </span>
                            {f.swatches && (
                              <span className="flex gap-1">
                                {f.swatches.map((hex) => (
                                  <span
                                    key={hex}
                                    title={hex}
                                    style={{ backgroundColor: hex }}
                                    className="h-3.5 w-3.5 rounded-sm border border-blue-900/25"
                                  />
                                ))}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-xs leading-relaxed text-slate-700">
                          {locale === "ta" ? f.howItCameTa : f.howItCameEn}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Chart-Grounded Predictions + Marriage Age & Kovil Highlights */}
      <RevealSection delay={0.05}>
        <section className="temple-card rounded-2xl p-5">
          <div className="mb-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
              {locale === "ta"
                ? "உங்கள் ஜாதகத்தின் அடிப்படையிலான துல்லியப் பலன்கள்"
                : "CHART-GROUNDED PREDICTIONS (RASHI · LAGNA · CAREER · WEALTH · DASHA)"}
            </p>
            <h3 className="text-lg font-extrabold text-blue-950">
              {locale === "ta"
                ? "ராசி, லக்னம் மற்றும் வாழ்க்கை பிரிவு பலன்கள்"
                : "Your Sidereal Chart Interpretations"}
            </h3>
          </div>

          <StaggerGrid className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {predictions.map((pred) => (
              <StaggerItem key={pred.id}>
                <div className="h-full rounded-xl border border-blue-200 bg-white p-4 shadow-sm transition hover:border-yellow-400">
                  <h4 className="text-sm font-bold text-blue-950">
                    {locale === "ta" ? pred.titleTa : pred.titleEn}
                  </h4>
                  <p className="mt-1 text-[11px] font-semibold text-blue-700">
                    {locale === "ta" ? pred.basisTa : pred.basisEn}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {locale === "ta" ? pred.textTa : pred.textEn}
                  </p>
                </div>
              </StaggerItem>
            ))}

            {/* Marriage Age Highlight Card */}
            <StaggerItem>
              <div className="flex h-full flex-col rounded-xl border-2 border-yellow-400 bg-gradient-to-br from-blue-900 to-blue-800 p-4 text-white shadow-md">
                <h4 className="flex items-center gap-2 text-sm font-bold text-yellow-300">
                  <HeartHandshake className="h-4 w-4" />
                  <span>
                    {locale === "ta"
                      ? "திருமண வயது & 7-ம் வீடு"
                      : "Marriage Age & 7th House"}
                  </span>
                </h4>
                <p className="mt-1.5 text-base font-extrabold text-white">
                  {locale === "ta"
                    ? marriage.likelyAgeRangeTa
                    : marriage.likelyAgeRangeEn}
                </p>
                <p className="mt-1 text-[11px] font-medium text-yellow-200">
                  {locale === "ta"
                    ? marriage.timingCategoryLabelTa
                    : marriage.timingCategoryLabelEn}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-blue-100">
                  {locale === "ta"
                    ? `ரஜ்ஜு: ${marriage.poruthamSelf.rajjuTa} · கணம்: ${marriage.poruthamSelf.ganaTa}`
                    : `Rajju: ${marriage.poruthamSelf.rajjuEn} · Gana: ${marriage.poruthamSelf.ganaEn}`}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab("marriage")}
                  className="btn-blue-yellow mt-auto w-full rounded-lg px-3 py-1.5 text-xs font-bold"
                >
                  {locale === "ta"
                    ? "முழு திருமண வயது & பொருத்தம் →"
                    : "Open Marriage Age & Porutham →"}
                </button>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </section>
      </RevealSection>

      {/* Bottom Hub: Kundali Preview + Dasha + Panchang + Rashi Kovil Spotlight */}
      <RevealSection delay={0.06}>
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="temple-card rounded-2xl p-5 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-blue-950">
                {locale === "ta" ? "ராசி கட்டம் (சுருக்கம்)" : "Kundali Snapshot"}
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab("kundali")}
                className="text-xs font-bold text-blue-700 hover:underline"
              >
                {locale === "ta" ? "நவாம்சம் (D9) →" : "Open D1 & D9 →"}
              </button>
            </div>
            <SouthIndianKundali
              chart={chart}
              locale={locale}
              onSelectGraha={onSelectGraha}
            />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-7">
            {activeDasha && (
              <div className="temple-card rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
                      {locale === "ta"
                        ? "நடப்பு மகாதசை காலம்"
                        : "CURRENT MAHADASHA ARC"}
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold text-blue-950">
                      {formatGraha(activeDasha.lord, locale)} ·{" "}
                      {activeDasha.durationYears}{" "}
                      {locale === "ta" ? "ஆண்டுகள்" : "Years"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab("dasha")}
                    className="btn-blue rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                  >
                    {locale === "ta"
                      ? "120-ஆண்டு அட்டவணை"
                      : "Full 120-Yr Timeline"}
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{activeDasha.startIso}</span>
                    <span className="font-bold text-blue-800">
                      {activeDasha.progressPercent}%{" "}
                      {locale === "ta" ? "நிறைவு" : "Elapsed"}
                    </span>
                    <span>{activeDasha.endIso}</span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full border border-blue-200 bg-blue-50">
                    <div
                      style={{
                        width: `${Math.max(4, activeDasha.progressPercent)}%`,
                      }}
                      className="hero-gold-shimmer h-full rounded-full"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="temple-card rounded-2xl p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
                  {locale === "ta"
                    ? "பஞ்சாங்கம் & இன்றைய பலம்"
                    : "TODAY'S PANCHANG"}
                </p>
                <p className="mt-1.5 text-base font-bold text-blue-950">
                  {locale === "ta"
                    ? chart.panchang.tithiTa
                    : chart.panchang.tithi}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {locale === "ta"
                    ? `யோகம்: ${chart.panchang.yogaTa} · உதயம்: ${chart.panchang.sunriseLocal}`
                    : `Yoga: ${chart.panchang.yoga} · Sunrise: ${chart.panchang.sunriseLocal}`}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab("muhurta")}
                  className="mt-3 text-xs font-bold text-blue-700 hover:underline"
                >
                  {locale === "ta"
                    ? "சுப / அசுப முகூர்த்தம் →"
                    : "View Shubha & Ashubha →"}
                </button>
              </div>

              <div className="temple-card rounded-2xl p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-blue-700">
                  <Landmark className="h-3.5 w-3.5 text-yellow-600" />
                  <span>
                    {locale === "ta"
                      ? "உங்கள் ராசி திருக்கோவில்"
                      : "YOUR RASHI KOVIL"}
                  </span>
                </p>
                <p className="mt-1.5 text-sm font-bold text-blue-950">
                  {locale === "ta"
                    ? rashiKovil.primaryTempleTa
                    : rashiKovil.primaryTempleEn}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {locale === "ta"
                    ? rashiKovil.locationTa
                    : rashiKovil.locationEn}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab("kovils")}
                  className="mt-3 text-xs font-bold text-blue-700 hover:underline"
                >
                  {locale === "ta"
                    ? "12 ராசி கோவில்கள் & துவாதச கிரகங்கள் →"
                    : "All 12 Rashi Temples & Grahas →"}
                </button>
              </div>
            </div>

            <div className="temple-card flex items-center gap-3 rounded-2xl p-4">
              <Flame className="h-5 w-5 shrink-0 text-yellow-600" />
              <div className="text-xs">
                <span className="font-bold text-blue-950">
                  {locale === "ta" ? rashiMeta.elementTa : rashiMeta.elementEn} ·{" "}
                  {locale === "ta" ? rashiMeta.natureTa : rashiMeta.natureEn}
                </span>
                <p className="mt-0.5 text-slate-600">
                  {locale === "ta" ? rashiMeta.traitsTa : rashiMeta.traitsEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
