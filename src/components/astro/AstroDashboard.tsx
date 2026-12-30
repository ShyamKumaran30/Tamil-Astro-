"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  BookOpen,
  Box,
  CalendarDays,
  ChevronDown,
  Clock,
  Compass,
  Globe,
  HeartHandshake,
  Home,
  Landmark,
  Layers,
  MessageSquare,
  Sparkles,
  Sun,
} from "lucide-react";
import type { DeliveredReading } from "@/lib/astro/deliverReading";
import {
  formatNakshatra,
  formatRashi,
  SADE_SATI_LABELS,
  type RashiKey,
} from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload, GrahaKey, PlanetPosition } from "@/lib/astro/types";
import { AstroAssistantDrawer } from "@/components/astro/AstroAssistantDrawer";
import {
  BirthInputForm,
  type BirthLocationInput,
  type ChartLoadedEvent,
} from "@/components/astro/BirthInputForm";
import { DashaTimelinePanel } from "@/components/astro/DashaTimelinePanel";
import { GrahaDrawer } from "@/components/astro/GrahaDrawer";
import { HomeShowcase } from "@/components/astro/HomeShowcase";
import { KovilTharisanamPanel } from "@/components/astro/KovilTharisanamPanel";
import { Kundali3DOrrery } from "@/components/astro/Kundali3DOrrery";
import { MarriagePoruthamPanel } from "@/components/astro/MarriagePoruthamPanel";
import { MarriageSection } from "@/components/astro/MarriageSection";
import { OverviewSection } from "@/components/astro/OverviewSection";
import {
  PanchangamPanel,
  TodayPanchangamStrip,
} from "@/components/astro/PanchangamPanel";
import { PlanetaryPositionsPanel } from "@/components/astro/PlanetaryPositionsPanel";
import { ReadingPanel } from "@/components/astro/ReadingPanel";
import { RemediesYogasPanel } from "@/components/astro/RemediesYogasPanel";
import {
  CosmicSkyBackdrop,
  ScrollProgressBar,
} from "@/components/ui/MotionPrimitives";

type PrimaryTab = "home" | "jathagam" | "porutham" | "panchangam" | "kovils";

type JathagamSubTab =
  | "overview"
  | "kundali"
  | "dasha"
  | "planets"
  | "marriage"
  | "muhurta"
  | "remedies";

function BrandStarLogo() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 60 60"
      className="animate-float-slow shrink-0 drop-shadow-[0_0_12px_rgba(244,190,68,0.85)]"
      aria-hidden="true"
    >
      <path
        d="M12 44 C10 24, 24 10, 44 12"
        fill="none"
        stroke="#ffe191"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M32 7 L36.5 22.5 L52 24 L38.5 32.5 L42.5 48 L30 37 L16 45 L21.5 30 L10 19 L25.5 20.5 Z"
        fill="#fbd160"
        stroke="#d6931e"
        strokeWidth="1.2"
      />
      <circle cx="31" cy="28" r="4" fill="#ffffff" />
      <circle cx="15" cy="14" r="1.8" fill="#ffe7a0" />
      <circle cx="48" cy="44" r="1.5" fill="#ffe7a0" />
    </svg>
  );
}

export function AstroDashboard() {
  const [locale, setLocale] = useState<AstroLocale>("ta");
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>("home");
  const [jathagamTab, setJathagamTab] = useState<JathagamSubTab>("overview");
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [chart, setChart] = useState<ChartPayload | null>(null);
  const [chartHash, setChartHash] = useState<string | null>(null);
  const [chartLocation, setChartLocation] = useState<BirthLocationInput | null>(
    null
  );
  const [readingDateLocal, setReadingDateLocal] = useState<string | null>(null);
  const [reading, setReading] = useState<DeliveredReading | null>(null);

  const [selectedRashi, setSelectedRashi] = useState<RashiKey>("Vrishabha");
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetPosition | null>(
    null
  );
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantFocusGraha, setAssistantFocusGraha] = useState<
    string | undefined
  >(undefined);
  const [loadingReading, setLoadingReading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const birthFormRef = useRef<HTMLDivElement | null>(null);

  const fetchDailyReading = useCallback(
    async (
      hash: string,
      targetLocale: AstroLocale,
      loc: BirthLocationInput,
      dateLocal: string
    ) => {
      setLoadingReading(true);
      try {
        const res = await fetch("/api/reading/daily", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chartHash: hash,
            readingDateLocal: dateLocal,
            country: loc.country,
            place: loc.place,
            timezone: loc.timezone,
            locale: targetLocale,
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.reading) {
          setReading(data.reading as DeliveredReading);
        }
      } catch {
        // Silent fallback
      } finally {
        setLoadingReading(false);
      }
    },
    []
  );

  function handleLocaleSwitch(nextLocale: AstroLocale) {
    setLocale(nextLocale);
    if (chartHash && chartLocation && readingDateLocal) {
      void fetchDailyReading(
        chartHash,
        nextLocale,
        chartLocation,
        readingDateLocal
      );
    }
  }

  function handleChartLoaded(payload: ChartLoadedEvent) {
    setLoadError(null);
    setChart(payload.chart);
    setChartHash(payload.chartHash);
    setChartLocation(payload.location);
    setReadingDateLocal(payload.readingDateLocal);
    setActiveProfileId(payload.profileId);
    setSelectedRashi(payload.chart.core.rashi.name);
    setSelectedPlanet(null);
    void fetchDailyReading(
      payload.chartHash,
      locale,
      payload.location,
      payload.readingDateLocal
    );
  }

  function handleActiveProfileRemoved() {
    setActiveProfileId(null);
    setChart(null);
    setChartHash(null);
    setChartLocation(null);
    setReadingDateLocal(null);
    setReading(null);
    setSelectedPlanet(null);
    setAssistantOpen(false);
  }

  function openGrahaDrawer(planet: PlanetPosition) {
    setAssistantOpen(false);
    setSelectedPlanet(planet);
  }

  function openAssistant(focusGraha?: GrahaKey | string) {
    setSelectedPlanet(null);
    setAssistantFocusGraha(focusGraha);
    setAssistantOpen(true);
  }

  function scrollToBirthForm() {
    if (primaryTab !== "home") {
      setPrimaryTab("home");
      setTimeout(() => {
        birthFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
      return;
    }
    birthFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const navItems: Array<{
    id: PrimaryTab;
    labelEn: string;
    labelTa: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "home", labelEn: "Home", labelTa: "முகப்பு", icon: Home },
    { id: "jathagam", labelEn: "Rasi / Chart", labelTa: "ராசி பலன்கள்", icon: Sparkles },
    { id: "panchangam", labelEn: "Panchangam", labelTa: "பஞ்சாங்கம்", icon: CalendarDays },
    { id: "porutham", labelEn: "Porutham", labelTa: "பொருத்தம்", icon: HeartHandshake },
    { id: "kovils", labelEn: "Temples", labelTa: "கோவில்கள்", icon: BookOpen },
  ];

  const jathagamSubTabs: Array<{
    id: JathagamSubTab;
    labelEn: string;
    labelTa: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "overview", labelEn: "Summary", labelTa: "சுருக்கம்", icon: Sparkles },
    { id: "kundali", labelEn: "Kattam D1/D9", labelTa: "ஜாதக கட்டம்", icon: Compass },
    { id: "dasha", labelEn: "Dasha", labelTa: "தசா புக்தி", icon: Clock },
    { id: "planets", labelEn: "Navagrahas", labelTa: "நவக்கிரகங்கள்", icon: Layers },
    { id: "marriage", labelEn: "Marriage Guidance", labelTa: "திருமண வழிகாட்டுதல்", icon: HeartHandshake },
    { id: "muhurta", labelEn: "Muhurta", labelTa: "முகூர்த்தம்", icon: Sun },
    { id: "remedies", labelEn: "Remedies", labelTa: "பரிகாரம்", icon: Box },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-hidden">
        <CosmicSkyBackdrop />
        <ScrollProgressBar />

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 pb-10 pt-4 sm:px-6 lg:px-8">
          {/* COSMIC HEADER BAR matching uploaded screenshot */}
          <header className="flex flex-col gap-4 pb-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Brand Logo + Bilingual Subtitle */}
            <button
              type="button"
              onClick={() => setPrimaryTab("home")}
              className="flex items-center gap-3 text-left focus:outline-none"
            >
              <BrandStarLogo />
              <div>
                <h1 className="text-2xl font-extrabold leading-tight tracking-wide text-[#ffe49c] sm:text-3xl">
                  {locale === "ta" ? "நட்சத்திர வழி" : "Natchathira Vazhi"}
                </h1>
                <p className="text-xs text-[#e2d4f0] sm:text-[13px]">
                  <span className="font-semibold text-white">
                    {locale === "ta" ? "Natchathira Vazhi" : "நட்சத்திர வழி"}
                  </span>{" "}
                  <span className="mx-1.5 text-[#f4be44]/70">|</span>
                  {locale === "ta"
                    ? "ராசி பலன்கள் · தினபலன் · பஞ்சாங்கம் · ஜாதகம்"
                    : "Rasi Insights · Daily · Panchangam · Jathagam"}
                </p>
              </div>
            </button>

            {/* Right Navigation Pills + Language Toggle */}
            <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
              <nav
                aria-label="Primary navigation"
                className="flex flex-wrap items-center gap-1 text-xs font-bold sm:gap-1.5 sm:text-sm"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = primaryTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPrimaryTab(item.id)}
                      className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 transition ${
                        active
                          ? "text-[#ffe7a3]"
                          : "text-[#f2e8fa] hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="cosmicNavPill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-0 rounded-full border-2 border-[#f4be44] bg-[#461659]/85 shadow-[0_0_16px_rgba(244,190,68,0.4)]"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 text-[#f4be44]" />
                      <span className="relative z-10">
                        {locale === "ta" ? item.labelTa : item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <span
                aria-hidden="true"
                className="hidden h-6 w-px bg-white/25 lg:block"
              />

              {/* Compact Bilingual Switcher */}
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center rounded-full border border-[#f4be44]/50 bg-[#2c0e3e]/75 p-0.5 text-[11px] font-bold backdrop-blur"
              >
                <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[#f4be44]" />
                <button
                  type="button"
                  onClick={() => handleLocaleSwitch("en")}
                  className={`rounded-full px-2.5 py-1 transition ${
                    locale === "en"
                      ? "bg-[#f4be44] text-[#2c0c3b]"
                      : "text-white/90 hover:text-white"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => handleLocaleSwitch("ta")}
                  className={`rounded-full px-2.5 py-1 transition ${
                    locale === "ta"
                      ? "bg-[#f4be44] text-[#2c0c3b]"
                      : "text-white/90 hover:text-white"
                  }`}
                >
                  தமிழ்
                </button>
              </div>

              {chart && chartHash && chartLocation && (
                <button
                  type="button"
                  onClick={() => openAssistant(selectedPlanet?.graha)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#f4be44]/70 bg-[#521b69]/80 px-3 py-1.5 text-[11px] font-bold text-[#ffe6a0] transition hover:bg-[#6a2880]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {locale === "ta" ? "AI உதவி" : "AI Assist"}
                  </span>
                  <ChevronDown className="h-3 w-3" />
                </button>
              )}
            </div>
          </header>

          {/* Main Content Stage */}
          <main className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={primaryTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                {primaryTab === "home" && (
                  <>
                    {/* Floating Ivory Pill Today's Panchangam Bar */}
                    <TodayPanchangamStrip
                      locale={locale}
                      place={chartLocation?.place ?? "Coimbatore, Tamil Nadu"}
                      lat={chartLocation?.lat ?? 11.0168}
                      lon={chartLocation?.lon ?? 76.9558}
                      tz={chartLocation?.timezone ?? "Asia/Kolkata"}
                      onOpenFull={() => setPrimaryTab("panchangam")}
                    />

                    {/* Cosmic Hero Card + 3x2 Action Tiles + 12 Rashis Grid */}
                    <HomeShowcase
                      locale={locale}
                      selectedRashi={selectedRashi}
                      onSelectRashi={setSelectedRashi}
                      onOpenDaily={() => setPrimaryTab("panchangam")}
                      onOpenWeekly={() => {
                        if (chart) {
                          setPrimaryTab("jathagam");
                          setJathagamTab("dasha");
                        } else {
                          scrollToBirthForm();
                        }
                      }}
                      onOpenMonthly={() => {
                        if (chart) {
                          setPrimaryTab("jathagam");
                          setJathagamTab("planets");
                        } else {
                          scrollToBirthForm();
                        }
                      }}
                      onOpenYearly={() => {
                        if (chart) {
                          setPrimaryTab("jathagam");
                          setJathagamTab("marriage");
                        } else {
                          scrollToBirthForm();
                        }
                      }}
                      onOpenPorutham={() => setPrimaryTab("porutham")}
                      onOpenJathagam={() => {
                        if (chart) {
                          setPrimaryTab("jathagam");
                          setJathagamTab("overview");
                        } else {
                          scrollToBirthForm();
                        }
                      }}
                      onOpenTemples={() => setPrimaryTab("kovils")}
                    />

                    {/* Active Chart Strip when loaded */}
                    {chart && (
                      <div className="temple-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-[#3f1452]">
                            {chart.meta.name}
                          </span>
                          <span className="rounded-full bg-[#f4e8fb] px-2.5 py-0.5 font-semibold text-[#3f1452]">
                            {formatRashi(chart.core.rashi.name, locale)}
                          </span>
                          <span className="rounded-full bg-[#f4e8fb] px-2.5 py-0.5 font-semibold text-[#3f1452]">
                            {formatNakshatra(chart.core.nakshatra.name, locale)} P
                            {chart.core.nakshatra.pada}
                          </span>
                          <span className="rounded-full bg-[#f9da88] px-2.5 py-0.5 font-bold text-[#2b1038]">
                            {locale === "ta" ? "லக்னம்:" : "Lagna:"}{" "}
                            {formatRashi(chart.core.lagna.rashi, locale)}
                          </span>
                          <span className="text-[#5c4268]">
                            {SADE_SATI_LABELS[chart.transits.sadeSatiStatus][locale]}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPrimaryTab("jathagam");
                            setJathagamTab("overview");
                          }}
                          className="btn-plum rounded-full px-4 py-1.5 text-xs font-bold"
                        >
                          {locale === "ta" ? "ஜாதகம் திறக்க" : "Open Jathagam"}
                        </button>
                      </div>
                    )}

                    {/* Birth Details Entry & Saved Profiles Table */}
                    <div ref={birthFormRef}>
                      <BirthInputForm
                        locale={locale}
                        activeProfileId={activeProfileId}
                        onChartLoaded={handleChartLoaded}
                        onActiveProfileRemoved={handleActiveProfileRemoved}
                        onError={(m) => setLoadError(m)}
                      />
                    </div>

                    {loadError && (
                      <div className="rounded-xl border border-[#b91c1c]/40 bg-[#fef2f2] px-4 py-3 text-xs font-semibold text-[#7f1d1d]">
                        {loadError}
                      </div>
                    )}
                  </>
                )}

                {primaryTab === "jathagam" && (
                  <div className="space-y-5">
                    {!chart && (
                      <BirthInputForm
                        locale={locale}
                        activeProfileId={activeProfileId}
                        onChartLoaded={handleChartLoaded}
                        onActiveProfileRemoved={handleActiveProfileRemoved}
                        onError={(m) => setLoadError(m)}
                      />
                    )}

                    {chart && (
                      <>
                        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#e7d4b3] bg-[#fffaf3]/95 p-1.5 shadow-lg">
                          {jathagamSubTabs.map((sub) => {
                            const Icon = sub.icon;
                            const active = jathagamTab === sub.id;
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => setJathagamTab(sub.id)}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                                  active
                                    ? "bg-[#44165c] text-[#ffe49c] shadow"
                                    : "text-[#3f1452] hover:bg-[#f6edfa]"
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                <span>
                                  {locale === "ta" ? sub.labelTa : sub.labelEn}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {jathagamTab === "overview" && (
                          <OverviewSection
                            chart={chart}
                            locale={locale}
                            onSelectGraha={openGrahaDrawer}
                            onNavigateTab={(t) => {
                              if (t === "kovils") setPrimaryTab("kovils");
                              else setJathagamTab(t as JathagamSubTab);
                            }}
                          />
                        )}
                        {jathagamTab === "kundali" && (
                          <div className="grid gap-6 lg:grid-cols-12">
                            <div className="lg:col-span-7">
                              <Kundali3DOrrery
                                chart={chart}
                                locale={locale}
                                selectedGraha={selectedPlanet?.graha ?? null}
                                onSelectGraha={openGrahaDrawer}
                                initialView="south"
                              />
                            </div>
                            <div className="temple-card overflow-hidden rounded-2xl p-5 lg:col-span-5">
                              <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#2b1038]">
                                {locale === "ta"
                                  ? "கிரக பாகை & நிலை"
                                  : "Planetary Positions & Degrees"}
                              </h3>
                              <div className="divide-y divide-[#ede1cd] text-xs">
                                {chart.planets.map((p) => (
                                  <button
                                    key={p.graha}
                                    type="button"
                                    onClick={() => openGrahaDrawer(p)}
                                    className="flex w-full items-center justify-between py-2.5 text-left transition hover:bg-[#fff7e6]"
                                  >
                                    <span className="font-bold text-[#3f1452]">
                                      {p.displayName}
                                      {p.isRetrograde ? " (R)" : ""}
                                    </span>
                                    <span className="text-[#4a2b57]">
                                      {formatRashi(p.rashi, locale)} ·{" "}
                                      {p.degreeInSign.toFixed(1)}°
                                    </span>
                                    <span className="font-semibold text-[#b87b16]">
                                      {formatNakshatra(p.nakshatra, locale)} P
                                      {p.pada}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                        {jathagamTab === "dasha" && (
                          <DashaTimelinePanel
                            chart={chart}
                            locale={locale}
                            onSelectGraha={openGrahaDrawer}
                          />
                        )}
                        {jathagamTab === "planets" && (
                          <PlanetaryPositionsPanel
                            chart={chart}
                            locale={locale}
                            selectedGraha={selectedPlanet?.graha ?? null}
                            onSelectGraha={openGrahaDrawer}
                          />
                        )}
                        {jathagamTab === "marriage" && (
                          <MarriageSection chart={chart} locale={locale} />
                        )}
                        {jathagamTab === "muhurta" &&
                          (loadingReading && !reading ? (
                            <div className="temple-card rounded-2xl p-6 text-center text-sm font-semibold text-[#3f1452]">
                              {locale === "ta"
                                ? "கோச்சார & முகூர்த்த பலன் தயாராகிறது…"
                                : "Loading transit & Muhurta reading…"}
                            </div>
                          ) : (
                            <ReadingPanel
                              chart={chart}
                              reading={reading}
                              locale={locale}
                              showDebugSource={false}
                            />
                          ))}
                        {jathagamTab === "remedies" && (
                          <RemediesYogasPanel
                            chart={chart}
                            locale={locale}
                            onNavigateTab={(t) => {
                              if (t === "kovils") setPrimaryTab("kovils");
                              else setJathagamTab("marriage");
                            }}
                          />
                        )}
                      </>
                    )}
                  </div>
                )}

                {primaryTab === "porutham" && (
                  <MarriagePoruthamPanel
                    locale={locale}
                    onNavigateTab={(t) => setPrimaryTab(t)}
                  />
                )}

                {primaryTab === "panchangam" && (
                  <PanchangamPanel
                    locale={locale}
                    place={chartLocation?.place ?? "Coimbatore, Tamil Nadu"}
                    lat={chartLocation?.lat ?? 11.0168}
                    lon={chartLocation?.lon ?? 76.9558}
                    tz={chartLocation?.timezone ?? "Asia/Kolkata"}
                  />
                )}

                {primaryTab === "kovils" && chart ? (
                  <KovilTharisanamPanel
                    chart={chart}
                    locale={locale}
                    onSelectGraha={openGrahaDrawer}
                  />
                ) : primaryTab === "kovils" ? (
                  <div className="temple-card rounded-2xl p-6 text-center text-sm text-[#4a2b57]">
                    <Landmark className="mx-auto mb-2 h-8 w-8 text-[#d6931e]" />
                    <p className="font-bold text-[#2b1038]">
                      {locale === "ta"
                        ? "உங்கள் ராசிக்குரிய கோவில்களைத் தனிப்பயனாகக் காண, முகப்பில் பிறப்பு விவரங்களை உள்ளிடவும்."
                        : "Enter your birth details on the Home page to view your personalized Rashi, Lagna, and Dasha temples."}
                    </p>
                    <button
                      type="button"
                      onClick={scrollToBirthForm}
                      className="btn-plum mt-3 rounded-full px-5 py-2 text-xs font-bold"
                    >
                      {locale === "ta" ? "ஜாதகம் கணிக்க" : "Enter Birth Details"}
                    </button>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Subtle Footer on Sunrise Horizon */}
          <footer className="mt-10 rounded-2xl bg-[#2b0f3e]/90 px-4 py-3.5 text-center text-xs font-medium text-[#f5e7c9] backdrop-blur">
            <p>
              {locale === "ta"
                ? "பாரம்பரிய வழிகாட்டுதல் மட்டுமே · Traditional guidance only"
                : "Traditional guidance only · பாரம்பரிய வழிகாட்டுதல் மட்டுமே"}
            </p>
            <p className="mt-1 text-[11px] text-[#d6c2e4]">
              {locale === "ta"
                ? "திருக்கணித நிரயன முறை (Lahiri) · சேமிக்கப்பட்ட ஜாதகங்கள் உங்கள் உலாவியில் (localStorage) மட்டுமே சேமிக்கப்படும்."
                : "Thirukanitha Sidereal (Lahiri) · Saved profiles are stored locally in your browser (localStorage)."}
            </p>
          </footer>
        </div>

        <GrahaDrawer
          planet={selectedPlanet}
          chart={chart}
          locale={locale}
          transitNote={
            selectedPlanet && reading
              ? reading.alerts.find((a) =>
                  selectedPlanet.graha === "saturn"
                    ? a.code.includes("SHANI") || a.code === "SADE_SATI"
                    : selectedPlanet.graha === "rahu"
                      ? a.code === "RAHU_MOON_AXIS"
                      : false
                )?.[locale === "ta" ? "factTa" : "factEn"]
              : undefined
          }
          onAskAboutGraha={(g) => openAssistant(g)}
          onClose={() => setSelectedPlanet(null)}
        />

        {chart && chartHash && chartLocation && (
          <AstroAssistantDrawer
            open={assistantOpen}
            onClose={() => setAssistantOpen(false)}
            chart={chart}
            chartHash={chartHash}
            location={chartLocation}
            locale={locale}
            focusGraha={assistantFocusGraha}
          />
        )}
      </div>
    </MotionConfig>
  );
}
