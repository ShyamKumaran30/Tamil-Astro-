"use client";

import React, { useCallback, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Box,
  Compass,
  Clock,
  HeartHandshake,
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
import { KovilTharisanamPanel } from "@/components/astro/KovilTharisanamPanel";
import { Kundali3DOrrery } from "@/components/astro/Kundali3DOrrery";
import { MarriageSection } from "@/components/astro/MarriageSection";
import { OverviewSection } from "@/components/astro/OverviewSection";
import { PlanetaryPositionsPanel } from "@/components/astro/PlanetaryPositionsPanel";
import { ReadingPanel } from "@/components/astro/ReadingPanel";
import { RemediesYogasPanel } from "@/components/astro/RemediesYogasPanel";
import {
  ParallaxTempleHero,
  RevealSection,
  ScrollProgressBar,
} from "@/components/ui/MotionPrimitives";

type DashboardTab =
  | "overview"
  | "kundali"
  | "dasha"
  | "planets"
  | "marriage"
  | "muhurta"
  | "kovils"
  | "remedies";

export function AstroDashboard() {
  const [locale, setLocale] = useState<AstroLocale>("en");
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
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

  const tabs: Array<{
    id: DashboardTab;
    labelEn: string;
    labelTa: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "overview", labelEn: "Overview", labelTa: "முகப்பு", icon: Sparkles },
    { id: "kundali", labelEn: "Kundali D1/D9", labelTa: "ஜாதக கட்டம்", icon: Compass },
    { id: "dasha", labelEn: "Dasha Timeline", labelTa: "தசா புக்தி", icon: Clock },
    { id: "planets", labelEn: "Navagrahas", labelTa: "நவக்கிரகங்கள்", icon: Layers },
    { id: "marriage", labelEn: "Marriage Age", labelTa: "திருமண வயது", icon: HeartHandshake },
    { id: "muhurta", labelEn: "Muhurta", labelTa: "முகூர்த்தம்", icon: Sun },
    { id: "kovils", labelEn: "Kovil & 12 Grahas", labelTa: "கோவில் & கிரகம்", icon: Landmark },
    { id: "remedies", labelEn: "Yogas & Remedies", labelTa: "யோகம் & பரிகாரம்", icon: Box },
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
        {/* Cinematic Top Scroll Progress Indicator */}
        <ScrollProgressBar />

        {/* Subtle Blue-Gold Side Trim Pillars on Ultra-Wide Displays */}
        <div
          aria-hidden="true"
          className="temple-pillar-left pointer-events-none fixed inset-y-0 left-0 hidden w-2 2xl:block"
        />
        <div
          aria-hidden="true"
          className="temple-pillar-right pointer-events-none fixed inset-y-0 right-0 hidden w-2 2xl:block"
        />

        <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
          {/* Parallax Temple-Framed Royal Blue & Yellow Hero Header */}
          <ParallaxTempleHero className="rounded-2xl px-5 py-6 sm:px-7">
            <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <div className="flex items-center gap-3.5">
                  <span className="animate-float-slow flex h-11 w-11 items-center justify-center rounded-full border-2 border-yellow-300 bg-white/15 text-xl text-yellow-300 shadow-lg backdrop-blur">
                    ☸
                  </span>
                  <div>
                    <h1 className="text-xl font-extrabold tracking-wide text-white sm:text-2xl lg:text-3xl">
                      {locale === "ta"
                        ? "வேத ஜோதிடம் • ஜாதக அறிக்கை"
                        : "VEDIC ASTROLOGY • CELESTIAL KUNDALI"}
                    </h1>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-yellow-300">
                      {locale === "ta"
                        ? "தமிழ் & ஆங்கில ஜோதிடம் • திருமண வயது • திருக்கோவில் தரிசனம்"
                        : "Tamil & English Kundali • Marriage Age • Kovil Tharisanam"}
                    </p>
                  </div>
                </div>

                {chart && chartLocation && (
                  <p className="mt-3 text-xs text-blue-100">
                    <span className="font-bold text-yellow-300">
                      {chart.meta.name}
                    </span>{" "}
                    ({genderDisplay}) · {locale === "ta" ? "பிறப்பு:" : "DOB:"}{" "}
                    {chart.meta.birthDate} ·{" "}
                    {chart.meta.birthTime
                      ? format12HourTime(chart.meta.birthTime)
                      : ""}{" "}
                    ({chartLocation.timezone}) · {chartLocation.place},{" "}
                    {chartLocation.country}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="group"
                  aria-label="Language toggle"
                  className="inline-flex rounded-xl border border-yellow-300/70 bg-white/95 p-0.5 text-xs shadow"
                >
                  <button
                    type="button"
                    onClick={() => handleLocaleSwitch("en")}
                    className={`rounded-lg px-3.5 py-1.5 font-bold transition ${
                      locale === "en"
                        ? "bg-blue-700 text-white shadow"
                        : "text-blue-900 hover:bg-blue-50"
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLocaleSwitch("ta")}
                    className={`rounded-lg px-3.5 py-1.5 font-bold transition ${
                      locale === "ta"
                        ? "bg-blue-700 text-white shadow"
                        : "text-blue-900 hover:bg-blue-50"
                    }`}
                  >
                    தமிழ்
                  </button>
                </div>

                {chart && chartHash && chartLocation && (
                  <button
                    type="button"
                    onClick={() => openAssistant(selectedPlanet?.graha)}
                    className="btn-blue-yellow inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ta" ? "ஜோதிட உதவியாளர்" : "Ask Astro Assist"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {chart && (
              <div className="relative z-10 mt-4 flex flex-wrap gap-2 border-t border-white/20 pt-3.5 text-xs">
                <span className="rounded-full bg-white px-3 py-1 font-semibold text-blue-950 shadow-sm">
                  <strong className="text-blue-700">
                    {locale === "ta" ? "ராசி:" : "RASHI:"}
                  </strong>{" "}
                  {formatRashi(chart.core.rashi.name, locale)}
                </span>
                <span className="rounded-full bg-white px-3 py-1 font-semibold text-blue-950 shadow-sm">
                  <strong className="text-blue-700">
                    {locale === "ta" ? "நட்சத்திரம்:" : "NAKSHATRA:"}
                  </strong>{" "}
                  {formatNakshatra(chart.core.nakshatra.name, locale)} (
                  {locale === "ta"
                    ? `பாதம் ${chart.core.nakshatra.pada}`
                    : `Pada ${chart.core.nakshatra.pada}`}
                  )
                </span>
                <span className="rounded-full bg-yellow-300 px-3 py-1 font-bold text-blue-950 shadow-sm">
                  {locale === "ta" ? "லக்னம்:" : "LAGNA:"}{" "}
                  {formatRashi(chart.core.lagna.rashi, locale)} (
                  {chart.core.lagna.degreeInSign.toFixed(1)}°)
                </span>
                <span className="rounded-full border border-yellow-300/70 bg-blue-950/70 px-3 py-1 font-semibold text-yellow-200 backdrop-blur">
                  {SADE_SATI_LABELS[chart.transits.sadeSatiStatus][locale]}
                </span>
              </div>
            )}
          </ParallaxTempleHero>

          {/* Birth Details Table */}
          <RevealSection className="mt-5" delay={0.04}>
            <BirthInputForm
              locale={locale}
              activeProfileId={activeProfileId}
              onChartLoaded={handleChartLoaded}
              onActiveProfileRemoved={handleActiveProfileRemoved}
              onError={(m) => setLoadError(m)}
            />
          </RevealSection>

          {loadError && (
            <div className="mt-4 rounded-xl border-2 border-yellow-500 bg-yellow-50 px-4 py-3 text-xs font-semibold text-blue-950">
              {loadError}
            </div>
          )}

          {chart && (
            <>
              {/* Animated Sticky Tab Navigation Bar */}
              <nav
                aria-label="Dashboard sections"
                className="sticky top-2 z-30 mt-5 flex flex-wrap gap-1.5 rounded-2xl border-2 border-blue-200 bg-white/95 p-1.5 shadow-lg backdrop-blur"
              >
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                        active
                          ? "text-white"
                          : "text-blue-900 hover:bg-blue-50"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activeTabPill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-800 to-blue-700 shadow-md ring-2 ring-yellow-300"
                        />
                      )}
                      <Icon
                        className={`relative z-10 h-4 w-4 ${
                          active ? "text-yellow-300" : "text-blue-700"
                        }`}
                      />
                      <span className="relative z-10">
                        {locale === "ta" ? tab.labelTa : tab.labelEn}
                      </span>
                    </button>
                  );
                })}
              </nav>

              {/* Animated Tab Stage */}
              <main className="mt-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {activeTab === "overview" && (
                      <OverviewSection
                        chart={chart}
                        locale={locale}
                        onSelectGraha={openGrahaDrawer}
                        onNavigateTab={setActiveTab}
                      />
                    )}

                    {activeTab === "kundali" && (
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
                          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-blue-950">
                            {locale === "ta"
                              ? "கிரக பாகை & நிலை (சுருக்கம்)"
                              : "Planetary Positions & Degrees"}
                          </h3>
                          <div className="divide-y divide-blue-100 text-xs">
                            {chart.planets.map((p) => (
                              <button
                                key={p.graha}
                                type="button"
                                onClick={() => openGrahaDrawer(p)}
                                className="flex w-full items-center justify-between py-2.5 text-left transition hover:bg-yellow-50"
                              >
                                <span className="font-bold text-blue-950">
                                  {p.displayName}
                                  {p.isRetrograde ? " (R)" : ""}
                                </span>
                                <span className="text-slate-700">
                                  {formatRashi(p.rashi, locale)} ·{" "}
                                  {p.degreeInSign.toFixed(1)}°
                                </span>
                                <span className="font-semibold text-blue-700">
                                  {formatNakshatra(p.nakshatra, locale)} P
                                  {p.pada}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === "dasha" && (
                      <DashaTimelinePanel
                        chart={chart}
                        locale={locale}
                        onSelectGraha={openGrahaDrawer}
                      />
                    )}

                    {activeTab === "planets" && (
                      <PlanetaryPositionsPanel
                        chart={chart}
                        locale={locale}
                        selectedGraha={selectedPlanet?.graha ?? null}
                        onSelectGraha={openGrahaDrawer}
                      />
                    )}

                    {activeTab === "marriage" && (
                      <MarriageSection chart={chart} locale={locale} />
                    )}

                    {activeTab === "muhurta" &&
                      (loadingReading && !reading ? (
                        <div className="temple-card rounded-2xl p-6 text-center text-sm font-semibold text-blue-800">
                          {locale === "ta"
                            ? "கோச்சார & முகூர்த்த பலன் தயாராகிறது…"
                            : "Synthesizing grounded transit & Muhurta reading…"}
                        </div>
                      ) : (
                        <ReadingPanel
                          chart={chart}
                          reading={reading}
                          locale={locale}
                          showDebugSource={false}
                        />
                      ))}

                    {activeTab === "kovils" && (
                      <KovilTharisanamPanel
                        chart={chart}
                        locale={locale}
                        onSelectGraha={openGrahaDrawer}
                      />
                    )}

                    {activeTab === "remedies" && (
                      <RemediesYogasPanel
                        chart={chart}
                        locale={locale}
                        onNavigateTab={(t) => setActiveTab(t)}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </main>
            </>
          )}

          {/* Sacred Welcome Card before Birth Entry */}
          {!chart && (
            <RevealSection className="mt-6" delay={0.08}>
              <section className="temple-card overflow-hidden rounded-2xl p-6">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <div className="overflow-hidden rounded-2xl border-2 border-yellow-400 bg-blue-950 shadow-lg">
                      <img
                        src="/assets/temple/sacred-temple.webp"
                        alt={
                          locale === "ta"
                            ? "தென்னிந்திய திருக்கோவில் கோபுரம்"
                            : "Sacred South Indian Temple Gopuram"
                        }
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="space-y-3 lg:col-span-6">
                    <p className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-900">
                      {locale === "ta"
                        ? "உங்கள் துல்லியமான ஜாதகத்தைக் கணிக்க"
                        : "ENTER EXACT BIRTH DETAILS ABOVE"}
                    </p>
                    <h2 className="text-2xl font-extrabold text-blue-950">
                      {locale === "ta"
                        ? "தனிப்பயனாக்கப்பட்ட தமிழ் & ஆங்கில ஜாதக அறிக்கை"
                        : "Personalized Tamil & English Sidereal Kundali"}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {locale === "ta"
                        ? "பெயர், பாலினம், பிறந்த தேதி, நேரம் (AM/PM), ஊர் மற்றும் நாடு ஆகியவற்றை உள்ளிடவும். உங்கள் ராசி, லக்னம், திருமண வயது கணிப்பு, 12 ராசி திருக்கோவில் தரிசனம் (இடத்துடன்), மற்றும் துவாதச கிரக விளக்கங்கள் அனைத்தும் உடனே கணிக்கப்படும்."
                        : "Enter Name, Gender, Date of Birth, Time (AM/PM), and Place (auto-fills Country & Timezone) above to unlock your Rashi, Lagna, Marriage Age prediction, 10-Porutham profile, all 12 Rashi Kovil locations, and Dwadasha Kiragangal guide."}
                    </p>
                  </div>
                </div>
              </section>
            </RevealSection>
          )}

          {/* Crisp Blue-White Footer */}
          <footer className="mt-10 rounded-2xl border border-blue-200 bg-white px-5 py-4 text-center text-xs text-slate-600 shadow-sm">
            <p className="font-semibold text-blue-950">
              {locale === "ta"
                ? "வேத ஜோதிடக் கணிப்பகம் • திருக்கணித நிரயன முறை (JPL/Swiss Ephemeris)"
                : "Vedic Celestial Kundali Console • Thirukanitha Sidereal Engine"}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {locale === "ta"
                ? "குறிப்பு: சிந்தனை மற்றும் திட்டமிடலுக்கான பாரம்பரிய ஜோதிட வழிகாட்டுதல்; மருத்துவ, சட்ட அல்லது நிதி ஆலோசனை அல்ல."
                : "Traditional astrological guidance for reflection and planning; not medical, legal, or financial advice."}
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
