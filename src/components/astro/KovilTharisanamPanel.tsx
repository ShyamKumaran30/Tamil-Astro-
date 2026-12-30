"use client";

import React, { useMemo, useState } from "react";
import {
  Compass,
  ExternalLink,
  Landmark,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { DEITY_MANIFEST, RASHI_ASSETS } from "@/lib/astro/deityAssets";
import { formatGraha, formatRashi, RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import {
  DWADASHA_KIRAGANGAL,
  NAVAGRAHA_KOVILS,
  RASHI_KOVILS,
} from "@/lib/astro/kovilData";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

interface KovilTharisanamPanelProps {
  chart: ChartPayload;
  locale: AstroLocale;
  onSelectGraha: (planet: PlanetPosition) => void;
}

export function KovilTharisanamPanel({
  chart,
  locale,
  onSelectGraha,
}: KovilTharisanamPanelProps) {
  const [selectedRashiFilter, setSelectedRashiFilter] = useState<
    RashiKey | "all"
  >("all");
  const [searchText, setSearchText] = useState("");
  const [bodyFilter, setBodyFilter] = useState<
    "all" | "navagraha" | "astronomical"
  >("all");

  const moonRashi = chart.core.rashi.name;
  const lagnaRashi = chart.core.lagna.rashi;
  const activeDashaLord =
    chart.dashas.find((d) => d.isActive)?.lord ?? chart.dashas[0]?.lord;

  const myRashiKovil = RASHI_KOVILS[moonRashi];
  const myLagnaKovil = RASHI_KOVILS[lagnaRashi];
  const myDashaKovil = NAVAGRAHA_KOVILS.find((k) => k.graha === activeDashaLord);

  const filteredRashiKovils = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return RASHI_ORDER.map((r) => RASHI_KOVILS[r]).filter((item) => {
      if (selectedRashiFilter !== "all" && item.rashi !== selectedRashiFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.rashiEn.toLowerCase().includes(q) ||
        item.rashiTa.includes(q) ||
        item.primaryTempleEn.toLowerCase().includes(q) ||
        item.primaryTempleTa.includes(q) ||
        item.locationEn.toLowerCase().includes(q) ||
        item.locationTa.includes(q) ||
        item.districtEn.toLowerCase().includes(q)
      );
    });
  }, [selectedRashiFilter, searchText]);

  const filteredBodies = useMemo(() => {
    if (bodyFilter === "all") return DWADASHA_KIRAGANGAL;
    return DWADASHA_KIRAGANGAL.filter((b) => b.category === bodyFilter);
  }, [bodyFilter]);

  function openGraha(grahaKey?: GrahaKey) {
    if (!grahaKey) return;
    const found = chart.planets.find((p) => p.graha === grahaKey);
    if (found) onSelectGraha(found);
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner: Sacred Temple Tharisanam + Personalized Highlight */}
      <RevealSection>
        <section className="temple-card overflow-hidden rounded-2xl p-5 sm:p-6">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border-2 border-yellow-400 bg-blue-950 shadow-lg">
                <img
                  src={DEITY_MANIFEST.sacred_temple.src}
                  alt={
                    locale === "ta"
                      ? DEITY_MANIFEST.sacred_temple.altTa
                      : DEITY_MANIFEST.sacred_temple.altEn
                  }
                  className="aspect-video w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-yellow-400 bg-yellow-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-950">
                <Landmark className="h-3.5 w-3.5 text-blue-700" />
                <span>
                  {locale === "ta"
                    ? "உங்கள் ஜாதகத்திற்கு உகந்த திருக்கோவில் தரிசனம்"
                    : "PERSONALIZED KOVIL THARISANAM GUIDE"}
                </span>
              </div>

              <h2 className="text-2xl font-extrabold text-blue-950">
                {locale === "ta"
                  ? "திருக்கோவில் தரிசனம் & 12 ராசி பரிகார ஸ்தலங்கள்"
                  : "Sacred Temple Tharisanam & 12 Rashi Parihara Sthalams"}
              </h2>

              <p className="text-sm leading-relaxed text-slate-700">
                {locale === "ta"
                  ? `உங்கள் சந்திர ராசி (${formatRashi(moonRashi, "ta")}), லக்னம் (${formatRashi(lagnaRashi, "ta")}) மற்றும் நடப்பு தசை அதிபதி (${activeDashaLord ? formatGraha(activeDashaLord, "ta") : ""}) ஆகியவற்றின் அடிப்படையில் முக்கிய பரிகாரக் கோவில்களும், 12 ராசிகளுக்கான அனைத்து தமிழ்நாடு கோவில்களும், நவக்கிரக ஸ்தலங்களும் இங்கே தொகுக்கப்பட்டுள்ளன.`
                  : `Tailored to your Moon Rashi (${formatRashi(moonRashi, "en")}), Lagna (${formatRashi(lagnaRashi, "en")}), and active Dasha lord (${activeDashaLord ? formatGraha(activeDashaLord, "en") : ""}), alongside the complete 12-Rashi Tamil Nadu temple directory and Kumbakonam Navagraha circuit.`}
              </p>

              {/* Top 3 Personalized Quick Cards */}
              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${myRashiKovil.mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border-2 border-blue-200 bg-blue-50/70 p-3.5 transition hover:border-yellow-400 hover:bg-yellow-50"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    {locale === "ta" ? "ஜென்ம ராசி கோவில்" : "Your Rashi Temple"}
                  </p>
                  <p className="mt-1 text-sm font-bold text-blue-950">
                    {locale === "ta"
                      ? myRashiKovil.primaryTempleTa
                      : myRashiKovil.primaryTempleEn}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-700">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                    <span>
                      {locale === "ta"
                        ? myRashiKovil.locationTa
                        : myRashiKovil.locationEn}
                    </span>
                  </p>
                </a>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${myLagnaKovil.mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border-2 border-yellow-300 bg-yellow-50/80 p-3.5 transition hover:border-blue-600 hover:bg-blue-50"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-900">
                    {locale === "ta" ? "லக்ன பரிகார கோவில்" : "Your Lagna Temple"}
                  </p>
                  <p className="mt-1 text-sm font-bold text-blue-950">
                    {locale === "ta"
                      ? myLagnaKovil.primaryTempleTa
                      : myLagnaKovil.primaryTempleEn}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-700">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                    <span>
                      {locale === "ta"
                        ? myLagnaKovil.locationTa
                        : myLagnaKovil.locationEn}
                    </span>
                  </p>
                </a>
              </div>

              {myDashaKovil && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs shadow-sm">
                  <span className="text-slate-700">
                    <strong className="text-blue-900">
                      {locale === "ta" ? "நடப்பு தசை ஸ்தலம்:" : "Active Dasha Temple:"}
                    </strong>{" "}
                    {locale === "ta"
                      ? `${myDashaKovil.templeTa}, ${myDashaKovil.villageTa}`
                      : `${myDashaKovil.templeEn}, ${myDashaKovil.villageEn}`}
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${myDashaKovil.mapQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-blue inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-semibold"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>{locale === "ta" ? "வழிப்பாதை" : "Maps"}</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* Complete 12 Rashi Kovil Directory with Search & Rashi Chips */}
      <RevealSection delay={0.05}>
        <section className="space-y-4">
          <div className="temple-card rounded-2xl p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
                  {locale === "ta"
                    ? "12 ராசி பரிகாரத் திருக்கோவில்கள் (இடத்துடன்)"
                    : "COMPLETE 12-RASHI TEMPLE DIRECTORY & LOCATIONS"}
                </p>
                <h3 className="text-xl font-bold text-blue-950">
                  {locale === "ta"
                    ? "மேஷம் முதல் மீனம் வரை அனைத்து ராசி கோவில்கள்"
                    : "Sacred Temples for Every Rashi (Mesha to Meena)"}
                </h3>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={
                    locale === "ta"
                      ? "ராசி / கோவில் / ஊர் தேடுக…"
                      : "Search Rashi, temple, or city…"
                  }
                  className="w-full rounded-xl border border-blue-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                />
              </div>
            </div>

            {/* Rashi Filter Pills */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedRashiFilter("all")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selectedRashiFilter === "all"
                    ? "bg-blue-700 text-white shadow-sm ring-2 ring-yellow-300"
                    : "border border-blue-200 bg-blue-50 text-blue-900 hover:border-yellow-400"
                }`}
              >
                {locale === "ta" ? "அனைத்து 12 ராசிகள்" : "All 12 Rashis"}
              </button>
              {RASHI_ORDER.map((r) => {
                const isMine = r === moonRashi || r === lagnaRashi;
                const active = selectedRashiFilter === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRashiFilter(r)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "bg-blue-700 text-white ring-2 ring-yellow-300"
                        : isMine
                          ? "border border-yellow-500 bg-yellow-100 text-blue-950 hover:bg-yellow-200"
                          : "border border-blue-200 bg-white text-blue-900 hover:bg-blue-50"
                    }`}
                  >
                    {locale === "ta" ? RASHI_KOVILS[r].rashiTa : r}
                    {r === moonRashi ? " ★" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <StaggerGrid className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredRashiKovils.map((k) => {
              const isUserMoon = k.rashi === moonRashi;
              const isUserLagna = k.rashi === lagnaRashi;
              return (
                <StaggerItem key={k.rashi}>
                  <article
                    className={`temple-card flex h-full flex-col overflow-hidden rounded-2xl ${
                      isUserMoon
                        ? "border-2 border-yellow-500 ring-2 ring-yellow-200"
                        : isUserLagna
                          ? "border-2 border-blue-600"
                          : ""
                    }`}
                  >
                    {/* Header Strip with Rashi Image */}
                    <div className="flex items-center gap-3.5 border-b border-blue-100 bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 p-3.5 text-white">
                      <img
                        src={RASHI_ASSETS[k.rashi]}
                        alt={locale === "ta" ? k.rashiTa : k.rashiEn}
                        className="h-14 w-14 shrink-0 rounded-xl border-2 border-yellow-300 bg-blue-950 object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="truncate text-base font-bold text-yellow-300">
                            {locale === "ta" ? k.rashiTa : k.rashiEn}
                          </h4>
                          {isUserMoon && (
                            <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-[10px] font-bold text-blue-950">
                              {locale === "ta" ? "உங்கள் ராசி" : "Your Rashi"}
                            </span>
                          )}
                          {isUserLagna && (
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-blue-900">
                              {locale === "ta" ? "உங்கள் லக்னம்" : "Your Lagna"}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-blue-100">
                          {locale === "ta"
                            ? `அதிபதி: ${formatGraha(k.lord, "ta")}`
                            : `Lord: ${formatGraha(k.lord, "en")}`}
                        </p>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col gap-2.5 p-4 text-xs text-slate-700">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                          {locale === "ta" ? "முதன்மை பரிகாரக் கோவில்" : "Primary Parihara Temple"}
                        </p>
                        <h5 className="mt-0.5 text-sm font-bold text-blue-950">
                          {locale === "ta" ? k.primaryTempleTa : k.primaryTempleEn}
                        </h5>
                        <p className="mt-1 flex items-start gap-1.5 font-medium text-slate-800">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                          <span>
                            {locale === "ta"
                              ? `${k.locationTa} (${k.districtTa})`
                              : `${k.locationEn} · ${k.districtEn}`}
                          </span>
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-xl border border-blue-100 bg-blue-50/60 p-2.5 text-[11px]">
                        <div>
                          <span className="block font-semibold text-blue-900">
                            {locale === "ta" ? "உகந்த நாள்" : "Best Day"}
                          </span>
                          <span>{locale === "ta" ? k.bestDayTa : k.bestDayEn}</span>
                        </div>
                        <div>
                          <span className="block font-semibold text-blue-900">
                            {locale === "ta" ? "தெய்வம்" : "Deity"}
                          </span>
                          <span className="line-clamp-2">
                            {locale === "ta" ? k.deityTa : k.deityEn}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] leading-relaxed text-slate-600">
                        <strong className="text-blue-900">
                          {locale === "ta" ? "வழிபாடு: " : "Offering: "}
                        </strong>
                        {locale === "ta" ? k.offeringTa : k.offeringEn}
                      </p>

                      <p className="text-[11px] leading-relaxed text-slate-700">
                        {locale === "ta" ? k.benefitTa : k.benefitEn}
                      </p>

                      {/* Alternate Temples */}
                      <div className="rounded-xl border border-yellow-300 bg-yellow-50/70 p-2.5 text-[11px]">
                        <p className="font-bold text-blue-950">
                          {locale === "ta" ? "பிற முக்கியக் கோவில்கள்:" : "Also Visit:"}
                        </p>
                        <ul className="mt-1 space-y-1">
                          {k.alternateTemples.map((alt) => (
                            <li key={alt.nameEn} className="flex items-start justify-between gap-2">
                              <span className="text-slate-800">
                                • {locale === "ta" ? alt.nameTa : alt.nameEn}{" "}
                                <span className="text-slate-500">
                                  ({locale === "ta" ? alt.locationTa : alt.locationEn})
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-auto pt-1">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${k.mapQuery}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-blue inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                        >
                          <Compass className="h-3.5 w-3.5 text-yellow-300" />
                          <span>
                            {locale === "ta"
                              ? "Google Maps-இல் இடம் காண்க"
                              : "Open Location in Google Maps"}
                          </span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>
      </RevealSection>

      {/* Navagraha 9-Temple Circuit around Kumbakonam */}
      <RevealSection delay={0.05}>
        <section className="temple-card rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
              {locale === "ta"
                ? "கும்பகோணம் நவக்கிரக ஸ்தலங்கள் (9 கோவில்கள்)"
                : "TAMIL NADU NAVAGRAHA 9-TEMPLE CIRCUIT (KUMBAKONAM HUB)"}
            </p>
            <h3 className="text-xl font-bold text-blue-950">
              {locale === "ta"
                ? "நவக்கிரக திருக்கோவில்கள் & அமைவிடம்"
                : "Navagraha Parihara Temples & Exact Locations"}
            </h3>
          </div>

          <div className="overflow-x-auto rounded-xl border border-blue-200">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-blue-900 text-[11px] uppercase tracking-wider text-yellow-300">
                  <th className="px-4 py-3">{locale === "ta" ? "கிரகம்" : "Graha"}</th>
                  <th className="px-4 py-3">{locale === "ta" ? "திருக்கோவில்" : "Temple"}</th>
                  <th className="px-4 py-3">{locale === "ta" ? "ஊர் & மாவட்டம்" : "Village & District"}</th>
                  <th className="px-4 py-3">{locale === "ta" ? "தூரம்" : "Distance"}</th>
                  <th className="px-4 py-3 text-right">{locale === "ta" ? "இடம்" : "Map"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100 bg-white">
                {NAVAGRAHA_KOVILS.map((nk) => {
                  const isActiveDasha = nk.graha === activeDashaLord;
                  return (
                    <tr
                      key={nk.graha}
                      className={
                        isActiveDasha
                          ? "bg-yellow-50"
                          : "transition-colors hover:bg-blue-50/70"
                      }
                    >
                      <td className="px-4 py-3 font-bold text-blue-950">
                        <button
                          type="button"
                          onClick={() => openGraha(nk.graha)}
                          className="inline-flex items-center gap-2 text-left hover:text-blue-700 hover:underline"
                        >
                          <img
                            src={DEITY_MANIFEST[nk.graha].thumbSrc ?? DEITY_MANIFEST[nk.graha].src}
                            alt={DEITY_MANIFEST[nk.graha].labelEn}
                            className="h-9 w-7 rounded border border-yellow-400 object-cover object-top"
                          />
                          <span>
                            {formatGraha(nk.graha, locale)}
                            {isActiveDasha && (
                              <span className="ml-1.5 rounded-full bg-yellow-300 px-2 py-0.5 text-[9px] font-bold text-blue-950">
                                {locale === "ta" ? "நடப்பு தசை" : "Active"}
                              </span>
                            )}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3 font-semibold text-blue-900">
                        {locale === "ta" ? nk.templeTa : nk.templeEn}
                        <span className="block text-[11px] font-normal text-slate-600">
                          {locale === "ta" ? nk.deityTa : nk.deityEn}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="font-medium text-slate-900">
                          {locale === "ta" ? nk.villageTa : nk.villageEn}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {locale === "ta" ? nk.districtTa : nk.districtEn}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {locale === "ta" ? nk.distanceTa : nk.distanceEn}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${nk.mapQuery}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-blue inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          <MapPin className="h-3 w-3 text-yellow-300" />
                          <span>{locale === "ta" ? "இடம்" : "Directions"}</span>
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </RevealSection>

      {/* Dwadasha Kiragangal (12 Celestial Bodies & Grahas) Complete Section */}
      <RevealSection delay={0.05}>
        <section className="temple-card overflow-hidden rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-800">
                <Sparkles className="h-3.5 w-3.5 text-yellow-600" />
                <span>
                  {locale === "ta"
                    ? "துவாதச கிரகங்கள் — சரியான விளக்கம்"
                    : "DWADASHA KIRAGANGAL — CLASSICAL VS MODERN"}
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold text-blue-950">
                {locale === "ta"
                  ? "துவாதச கிரகங்கள் (9 நவக்கிரகங்கள் + 3 வான்பொருட்கள்)"
                  : "The Twelve Celestial Bodies & Grahas Explained"}
              </h3>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">
                {locale === "ta"
                  ? "குறிப்பு: பாரம்பரிய தமிழ் / வேத ஜோதிடக் கணிப்புகள் (ராசி, லக்னம், தசா-புக்தி, திருமண யோகம்) 9 நவக்கிரகங்களை மட்டுமே பயன்படுத்துகின்றன. பூமி (ஆதாரப் புள்ளி), வருணன் (நெப்டியூன்), இந்திரன் (யுரேனஸ்) ஆகிய மூன்றும் நவீன வானியல் ஒப்பீட்டிற்காகச் சேர்க்கப்பட்டுள்ளன."
                  : "Important accuracy note: Traditional Tamil/Vedic astrology predictions (Rashi, Lagna, Dasha, Marriage timing) use ONLY the 9 classical Navagrahas. Prithvi (Earth reference frame), Varuna (Neptune), and Indra (Uranus) are included strictly for modern astronomical context."}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", en: "All 12", ta: "அனைத்தும் 12" },
                  { id: "navagraha", en: "9 Navagrahas", ta: "9 நவக்கிரகங்கள்" },
                  { id: "astronomical", en: "3 Modern Bodies", ta: "3 வான்பொருட்கள்" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBodyFilter(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    bodyFilter === f.id
                      ? "bg-blue-700 text-white ring-2 ring-yellow-300"
                      : "border border-blue-200 bg-white text-blue-900 hover:bg-blue-50"
                  }`}
                >
                  {locale === "ta" ? f.ta : f.en}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 overflow-hidden rounded-2xl border-2 border-yellow-400 bg-blue-950 shadow-lg">
            <img
              src="/assets/grahas/twelve-grahas.webp"
              alt={
                locale === "ta"
                  ? "துவாதச கிரகங்கள் — 12 வான்பொருட்கள்"
                  : "The Twelve Celestial Bodies and Grahas"
              }
              className="aspect-video w-full object-contain"
            />
          </div>

          <StaggerGrid className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredBodies.map((body) => {
              const isCore = body.category === "navagraha";
              return (
                <StaggerItem key={body.id}>
                  <div
                    onClick={() => openGraha(body.grahaKey)}
                    className={`flex h-full flex-col rounded-xl border p-4 transition ${
                      isCore
                        ? "cursor-pointer border-blue-200 bg-white hover:border-yellow-400 hover:bg-yellow-50/40 hover:shadow-md"
                        : "border-yellow-300 bg-yellow-50/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-yellow-300">
                        {body.order}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isCore
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-200 text-blue-950"
                        }`}
                      >
                        {isCore
                          ? locale === "ta"
                            ? "நவக்கிரகம்"
                            : "Core Vedic"
                          : locale === "ta"
                            ? "வானியல்"
                            : "Astronomical"}
                      </span>
                    </div>

                    <h4 className="mt-2.5 text-sm font-bold text-blue-950">
                      {locale === "ta" ? body.nameTa : body.nameEn}
                    </h4>
                    <p className="text-[11px] font-medium text-blue-700">
                      {locale === "ta" ? body.dayOrRulingTa : body.dayOrRulingEn}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {locale === "ta" ? body.roleTa : body.roleEn}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>
      </RevealSection>
    </div>
  );
}
