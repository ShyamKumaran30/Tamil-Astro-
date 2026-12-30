"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Box,
  CalendarDays,
  Clock,
  Compass,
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
import { format12HourTime } from "@/lib/astro/timeFormat";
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
import { PanchangamPanel } from "@/components/astro/PanchangamPanel";
import { PlanetaryPositionsPanel } from "@/components/astro/PlanetaryPositionsPanel";
import { ReadingPanel } from "@/components/astro/ReadingPanel";
import { RemediesYogasPanel } from "@/components/astro/RemediesYogasPanel";
import {
  ParallaxTempleHero,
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
    setPrimaryTab("home");
    setTimeout(() => {
      birthFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function handleSelectHomeGraha(graha: GrahaKey) {
    if (chart) {
      const found = chart.planets.find((p) => p.graha === graha);
      if (found) {
        openGrahaDrawer(found);
        return;
      }
    }
    setPrimaryTab("kovils");
  }

  function handleSelectHomeRashi(_rashi: RashiKey) {
    void _rashi;
    setPrimaryTab("kovils");
  }

  const navItems: Array<{
    id: PrimaryTab;
    labelEn: string;
    labelTa: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "home", labelEn: "Home", labelTa: "முகப்பு", icon: Home },
    { id: "jathagam", labelEn: "Jathagam", labelTa: "ஜாதகம்", icon: Compass },
    { id: "porutham", labelEn: "Marriage Porutham", labelTa: "திருமணப் பொருத்தம்", icon: HeartHandshake },
    { id: "panchangam", labelEn: "Panchangam", labelTa: "பஞ்சாங்கம்", icon: CalendarDays },
    { id: "kovils", labelEn: "Temples", labelTa: "கோவில்கள்", icon: Landmark },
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

  const genderDisplay =
    chart?.meta.gender === "female"
      ? locale === "ta"
        ? "பெண்"
        : "Female"
      : chart?.meta.gender === "other"
        ? locale === "ta"
          ? "மற்றவை"
          : "Other"
        : locale === "ta"
          ? "ஆண்"
          : "Male";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-hidden">
        <ScrollProgressBar />

        {/* Full-Bleed Sacred Temple Banner matching uploaded reference */}
        <ParallaxTempleHero className="px-4 pb-16 pt-6 sm:px-8 sm:pb-20 sm:pt-8">
          <div className="relative z-10 mx-auto max-w-[1280px]">
            {/* Top Row: Brand + Language Pill */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="text-2xl text-[#f4cf77] sm:text-3xl"
                  >
                    ✦
                  </span>
                  <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                    {locale === "ta" ? "நட்சத்திர வழி" : "Natchathira Vazhi"}
                  </h1>
                </div>

                <p className="text-sm font-medium text-[#f5e3be] sm:text-base">
                  {locale === "ta"
                    ? "ஜாதகம் · திருமணப் பொருத்தம் · திருக்கோவில் தரிசனம்"
                    : "Jathagam · Marriage Porutham · Temple Tharisanam"}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={scrollToBirthForm}
                    className="btn-gold rounded-full px-6 py-2.5 text-sm font-extrabold"
                  >
                    {locale === "ta" ? "ஜாதகம் கணிக்க" : "Calculate Jathagam"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrimaryTab("porutham")}
                    className="rounded-full border-2 border-[#f4cf77]/80 bg-[#460b14]/50 px-6 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-[#5e131e]"
                  >
                    {locale === "ta" ? "திருமணப் பொருத்தம்" : "Marriage Porutham"}
                  </button>
                </div>
              </motion.div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="group"
                  aria-label="Language switch"
                  className="inline-flex items-center rounded-full bg-white px-1 py-1 text-xs font-bold shadow-lg"
                >
                  <button
                    type="button"
                    onClick={() => handleLocaleSwitch("en")}
                    className={`rounded-full px-3.5 py-1 transition ${
                      locale === "en"
                        ? "bg-[#5e131e] text-white"
                        : "text-[#460b14] hover:bg-[#fdf6eb]"
                    }`}
                  >
                    English
                  </button>
                  <span className="px-0.5 text-[#c9b49a]">|</span>
                  <button
                    type="button"
                    onClick={() => handleLocaleSwitch("ta")}
                    className={`rounded-full px-3.5 py-1 transition ${
                      locale === "ta"
                        ? "bg-[#5e131e] text-white"
                        : "text-[#460b14] hover:bg-[#fdf6eb]"
                    }`}
                  >
                    தமிழ்
                  </button>
                </div>

                {chart && chartHash && chartLocation && (
                  <button
                    type="button"
                    onClick={() => openAssistant(selectedPlanet?.graha)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#f4cf77]/80 bg-[#460b14]/75 px-3.5 py-2 text-xs font-bold text-[#fde6a6] backdrop-blur transition hover:bg-[#5e131e]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ta" ? "ஜோதிட உதவியாளர்" : "Astro Assist"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Active Chart Summary Pills */}
            {chart && chartLocation && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/15 pt-3.5 text-xs">
                <span className="font-bold text-[#fde6a6]">
                  {chart.meta.name} ({genderDisplay})
                </span>
                <span className="rounded-full bg-white/95 px-2.5 py-0.5 font-semibold text-[#460b14]">
                  {formatRashi(chart.core.rashi.name, locale)}
                </span>
                <span className="rounded-full bg-white/95 px-2.5 py-0.5 font-semibold text-[#460b14]">
                  {formatNakshatra(chart.core.nakshatra.name, locale)} (P
                  {chart.core.nakshatra.pada})
                </span>
                <span className="rounded-full bg-[#e4a93c] px-2.5 py-0.5 font-bold text-[#3a0910]">
                  {locale === "ta" ? "லக்னம்:" : "Lagna:"}{" "}
                  {formatRashi(chart.core.lagna.rashi, locale)} (
                  {chart.core.lagna.degreeInSign.toFixed(1)}°)
                </span>
                <span className="rounded-full bg-[#3c0a12]/80 px-2.5 py-0.5 text-[#f5e3be] ring-1 ring-[#e4a93c]/40">
                  {SADE_SATI_LABELS[chart.transits.sadeSatiStatus][locale]}
                </span>
                {chart.meta.birthTime && (
                  <span className="text-[#f5e3be]/85">
                    {chart.meta.birthDate} · {format12HourTime(chart.meta.birthTime)}
                  </span>
                )}
              </div>
            )}
          </div>
        </ParallaxTempleHero>

        {/* Main Content Container overlapping the bottom of the temple banner */}
        <div className="relative z-20 mx-auto -mt-10 max-w-[1280px] px-4 pb-12 sm:px-6 lg:px-8">
          {/* Clean Horizontal Primary Navigation Bar (matches Porutham screenshot) */}
          <nav
            aria-label="Primary navigation"
            className="mb-5 flex flex-wrap items-center gap-1 overflow-x-auto rounded-2xl border border-[#e5d2b3] bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur sm:gap-2 sm:px-5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = primaryTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPrimaryTab(item.id)}
                  className={`relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "text-[#5e131e]"
                      : "text-[#6f5748] hover:text-[#460b14]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{locale === "ta" ? item.labelTa : item.labelEn}</span>
                  {active && (
                    <motion.span
                      layoutId="primaryNavUnderline"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-[#c98a1f]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Animated Page Stage */}
          <main className="space-y-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={primaryTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-7"
              >
                {primaryTab === "home" && (
                  <>
                    <div ref={birthFormRef}>
                      <BirthInputForm
                        locale={locale}
                        activeProfileId={activeProfileId}
                        onChartLoaded={(payload) => {
                          handleChartLoaded(payload);
                        }}
                        onActiveProfileRemoved={handleActiveProfileRemoved}
                        onError={(m) => setLoadError(m)}
                      />
                    </div>

                    {loadError && (
                      <div className="rounded-xl border border-[#b91c1c]/40 bg-[#fef2f2] px-4 py-3 text-xs font-semibold text-[#7f1d1d]">
                        {loadError}
                      </div>
                    )}

                    <HomeShowcase
                      locale={locale}
                      onSelectGraha={handleSelectHomeGraha}
                      onSelectRashi={handleSelectHomeRashi}
                      onOpenKattam={() => {
                        setPrimaryTab("jathagam");
                        setJathagamTab("kundali");
                      }}
                      onOpenPorutham={() => setPrimaryTab("porutham")}
                      onOpenPanchangam={() => setPrimaryTab("panchangam")}
                    />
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
                        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#eadcc6] bg-white p-1.5 shadow-sm">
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
                                    ? "bg-[#5e131e] text-white shadow"
                                    : "text-[#5e131e] hover:bg-[#fdf6eb]"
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
                              if (t === "kovils") {
                                setPrimaryTab("kovils");
                              } else {
                                setJathagamTab(t as JathagamSubTab);
                              }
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
                              <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#460b14]">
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
                                    <span className="font-bold text-[#460b14]">
                                      {p.displayName}
                                      {p.isRetrograde ? " (R)" : ""}
                                    </span>
                                    <span className="text-[#4a262a]">
                                      {formatRashi(p.rashi, locale)} ·{" "}
                                      {p.degreeInSign.toFixed(1)}°
                                    </span>
                                    <span className="font-semibold text-[#8c5f15]">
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
                            <div className="temple-card rounded-2xl p-6 text-center text-sm font-semibold text-[#5e131e]">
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
                  <div className="space-y-4">
                    <div className="temple-card rounded-2xl p-6 text-center text-sm text-[#4a262a]">
                      <p className="font-bold text-[#460b14]">
                        {locale === "ta"
                          ? "உங்கள் ராசிக்குரிய கோவில்களைத் தனிப்பயனாகக் காண, முகப்பில் பிறப்பு விவரங்களை உள்ளிடவும்."
                          : "Enter your birth details on the Home page to highlight your personalized Rashi, Lagna, and Dasha temples."}
                      </p>
                      <button
                        type="button"
                        onClick={scrollToBirthForm}
                        className="btn-maroon mt-3 rounded-full px-5 py-2 text-xs font-bold"
                      >
                        {locale === "ta" ? "ஜாதகம் கணிக்க" : "Enter Birth Details"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Sacred Maroon Footer matching reference */}
        <footer className="mt-4 bg-[#460b14] px-4 py-4 text-center text-xs font-medium text-[#f5e3be]">
          <p>
            {locale === "ta"
              ? "பாரம்பரிய வழிகாட்டுதல் மட்டுமே · Traditional guidance only"
              : "Traditional guidance only · பாரம்பரிய வழிகாட்டுதல் மட்டுமே"}
          </p>
          <p className="mt-1 text-[11px] text-[#d8be9a]">
            {locale === "ta"
              ? "திருக்கணித நிரயன முறை (Lahiri) · சேமிக்கப்பட்ட ஜாதகங்கள் உங்கள் உலாவியில் (localStorage) மட்டுமே சேமிக்கப்படும்."
              : "Thirukanitha Sidereal (Lahiri) · Saved profiles are stored locally in your browser (localStorage)."}
          </p>
        </footer>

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
