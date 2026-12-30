"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CalendarDays,
  CalendarRange,
  ChevronRight,
  ExternalLink,
  HeartHandshake,
  IdCard,
  Landmark,
  MapPin,
  MousePointerClick,
  TrendingUp,
} from "lucide-react";
import { RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import { RASHI_KOVILS } from "@/lib/astro/kovilData";
import type { AstroLocale } from "@/lib/astro/locale";
import {
  GoldenZodiacWheel,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

const RASHI_CARDS: Record<RashiKey, { symbol: string; en: string; ta: string }> = {
  Mesha: { symbol: "♈", en: "Mesham", ta: "மேஷம்" },
  Vrishabha: { symbol: "♉", en: "Rishabam", ta: "ரிஷபம்" },
  Mithuna: { symbol: "♊", en: "Mithunam", ta: "மிதுனம்" },
  Karka: { symbol: "♋", en: "Kadagam", ta: "கடகம்" },
  Simha: { symbol: "♌", en: "Simmam", ta: "சிம்மம்" },
  Kanya: { symbol: "♍", en: "Kanni", ta: "கன்னி" },
  Tula: { symbol: "♎", en: "Thulam", ta: "துலாம்" },
  Vrishchika: { symbol: "♏", en: "Viruchigam", ta: "விருச்சிகம்" },
  Dhanus: { symbol: "♐", en: "Dhanusu", ta: "தனுசு" },
  Makara: { symbol: "♑", en: "Magaram", ta: "மகரம்" },
  Kumbha: { symbol: "♒", en: "Kumbam", ta: "கும்பம்" },
  Meena: { symbol: "♓", en: "Meenam", ta: "மீனம்" },
};

interface HomeShowcaseProps {
  locale: AstroLocale;
  selectedRashi?: RashiKey;
  onSelectRashi: (rashi: RashiKey) => void;
  onOpenDaily: () => void;
  onOpenWeekly: () => void;
  onOpenMonthly: () => void;
  onOpenYearly: () => void;
  onOpenPorutham: () => void;
  onOpenJathagam: () => void;
  onOpenTemples: () => void;
}

export function HomeShowcase({
  locale,
  selectedRashi: controlledRashi,
  onSelectRashi,
  onOpenDaily,
  onOpenWeekly,
  onOpenMonthly,
  onOpenYearly,
  onOpenPorutham,
  onOpenJathagam,
  onOpenTemples,
}: HomeShowcaseProps) {
  const [localRashi, setLocalRashi] = useState<RashiKey>("Vrishabha");
  const [showRashiDetail, setShowRashiDetail] = useState(false);

  const activeRashi = controlledRashi ?? localRashi;
  const activeKovil = RASHI_KOVILS[activeRashi];

  const tiles: Array<{
    id: string;
    labelEn: string;
    labelTa: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    onClick: () => void;
  }> = [
    {
      id: "daily",
      labelEn: "Daily",
      labelTa: "தினபலன்",
      icon: Calendar,
      onClick: onOpenDaily,
    },
    {
      id: "weekly",
      labelEn: "Weekly",
      labelTa: "வாரபலன்",
      icon: CalendarDays,
      badge: "7",
      onClick: onOpenWeekly,
    },
    {
      id: "monthly",
      labelEn: "Monthly",
      labelTa: "மாதபலன்",
      icon: CalendarRange,
      badge: "31",
      onClick: onOpenMonthly,
    },
    {
      id: "yearly",
      labelEn: "Yearly",
      labelTa: "வருடபலன்",
      icon: TrendingUp,
      onClick: onOpenYearly,
    },
    {
      id: "porutham",
      labelEn: "Porutham",
      labelTa: "பொருத்தம் (திருமணம்)",
      icon: HeartHandshake,
      onClick: onOpenPorutham,
    },
    {
      id: "jathagam",
      labelEn: "Jathagam",
      labelTa: "ஜாதகம் பார்க்க",
      icon: IdCard,
      onClick: onOpenJathagam,
    },
  ];

  function handleRashiClick(rashi: RashiKey) {
    setLocalRashi(rashi);
    setShowRashiDetail(true);
    onSelectRashi(rashi);
  }

  return (
    <div className="space-y-6">
      {/* WIDE COSMIC PURPLE HERO CARD (matches reference pixel-by-pixel) */}
      <RevealSection>
        <section className="cosmic-hero-card rounded-[28px] p-5 sm:p-6 lg:px-7 lg:py-6">
          {/* Subtle inner starfield shimmer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 24% 55%, rgba(244,190,68,0.16), transparent 38%), radial-gradient(circle at 80% 35%, rgba(168,85,247,0.22), transparent 44%)",
            }}
          />

          <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
            {/* Left: Temple Gopuram + Rotating Golden Zodiac Wheel */}
            <div className="relative flex min-h-[190px] items-center justify-center sm:min-h-[210px] lg:col-span-4 lg:justify-start">
              {/* Soft Temple Gopuram on left edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 -left-6 h-56 w-48 opacity-85 sm:h-64 sm:w-56"
                style={{
                  backgroundImage: "url('/assets/temple/sacred-temple.webp')",
                  backgroundSize: "cover",
                  backgroundPosition: "center 32%",
                  maskImage:
                    "linear-gradient(to right, rgba(0,0,0,0.95) 55%, transparent 100%), linear-gradient(to top, rgba(0,0,0,0.95) 70%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, rgba(0,0,0,0.95) 45%, transparent 98%)",
                }}
              />
              {/* Rotating Golden Zodiac Wheel */}
              <GoldenZodiacWheel className="relative z-10 ml-12 h-40 w-40 sm:ml-20 sm:h-48 sm:w-48 lg:ml-16 lg:h-[205px] lg:w-[205px]" />
            </div>

            {/* Center: Title, Ornate Gold Line, Subtitle, Gold Pill Button */}
            <div className="space-y-3 text-center lg:col-span-4">
              {/* Decorative Gold Divider */}
              <div
                aria-hidden="true"
                className="mx-auto flex max-w-[190px] items-center gap-2 text-[#f4be44]"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#f4be44]" />
                <span className="text-xs">✦</span>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#f4be44]" />
              </div>

              <h2 className="text-2xl font-extrabold tracking-wide text-[#ffe49c] sm:text-3xl lg:text-[32px]">
                {locale === "ta" ? "இன்றைய ராசி பலன்" : "Today's Rasi Insights"}
              </h2>

              <p className="mx-auto max-w-[290px] text-xs leading-relaxed text-[#f0e5f7] sm:text-sm">
                {locale === "ta"
                  ? "உங்கள் ராசிக்கான தினபலன், அதிர்ஷ்ட நிறம், எண் மற்றும் முக்கிய ஆலோசனைகள்."
                  : "Daily guidance, lucky colors, numbers & verified chart insights for your Rasi."}
              </p>

              <div className="pt-1">
                <motion.button
                  type="button"
                  onClick={onOpenJathagam}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold"
                >
                  <span>
                    {locale === "ta"
                      ? "இன்றைய பலன் பார்க்கவும்"
                      : "View Today's Reading"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            {/* Right: 3x2 Plum Glass Action Tiles */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:col-span-4">
              {tiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <motion.button
                    key={tile.id}
                    type="button"
                    onClick={tile.onClick}
                    whileHover={{ y: -3, scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className="action-tile flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-center text-white"
                  >
                    <div className="relative flex items-center justify-center">
                      <Icon className="h-6 w-6 text-[#ffe08a]" />
                      {tile.badge && (
                        <span className="absolute -bottom-0.5 text-[9px] font-black text-[#2b1038]">
                          {tile.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold leading-tight text-[#fff5e2] sm:text-xs">
                      {locale === "ta" ? tile.labelTa : tile.labelEn}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* 12 RASHIS SECTION (matches luminous ivory pill grid on dawn sky) */}
      <RevealSection delay={0.05}>
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-7 w-1.5 rounded-full bg-gradient-to-b from-[#fbd160] to-[#d6931e]"
              />
              <h2 className="text-xl font-extrabold text-[#2b1038] sm:text-2xl">
                {locale === "ta" ? "12 ராசிகள்" : "12 Rashis"}
              </h2>
            </div>

            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3f1452] sm:text-sm">
              <span>
                {locale === "ta"
                  ? "உங்கள் ராசியைத் தேர்ந்தெடுத்து பலன்களைப் பார்க்கவும்"
                  : "Select your Rasi to view details & temple"}
              </span>
              <MousePointerClick className="h-4 w-4 text-[#d6931e]" />
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {RASHI_ORDER.map((rashi) => {
              const card = RASHI_CARDS[rashi];
              const isSelected = activeRashi === rashi;
              return (
                <StaggerItem key={rashi}>
                  <motion.button
                    type="button"
                    onClick={() => handleRashiClick(rashi)}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left ${
                      isSelected ? "rashi-pill-active" : "rashi-pill"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#531c68] to-[#2e0c3c] text-xl text-[#fbd160] shadow-inner ring-1 ring-[#f4be44]/40"
                      >
                        {card.symbol}
                      </span>
                      <span className="truncate text-sm font-extrabold text-[#2b1038]">
                        {locale === "ta" ? card.ta : card.en}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#4a1c64]" />
                  </motion.button>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          {/* Instant Quick Temple & Lord Card when user clicks a Rashi */}
          <AnimatePresence mode="wait">
            {showRashiDetail && (
              <motion.div
                key={activeRashi}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="temple-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:p-5"
              >
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="inline-flex items-center gap-1.5 font-extrabold text-[#471558]">
                    <Landmark className="h-4 w-4 text-[#d6931e]" />
                    <span>
                      {locale === "ta"
                        ? `${activeKovil.rashiTa} — ${activeKovil.primaryTempleTa}`
                        : `${activeKovil.rashiEn} — ${activeKovil.primaryTempleEn}`}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-[#5c4268]">
                    <MapPin className="h-3.5 w-3.5 text-[#d6931e]" />
                    <span>
                      {locale === "ta"
                        ? `${activeKovil.locationTa} (${activeKovil.districtTa}) · உகந்த நாள்: ${activeKovil.bestDayTa}`
                        : `${activeKovil.locationEn} · ${activeKovil.districtEn} · Best day: ${activeKovil.bestDayEn}`}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${activeKovil.mapQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#d6a449] bg-[#fff5d6] px-3.5 py-2 text-xs font-bold text-[#3f1452] transition hover:bg-[#f9da88]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{locale === "ta" ? "வரைபடம்" : "Google Maps"}</span>
                  </a>
                  <button
                    type="button"
                    onClick={onOpenTemples}
                    className="btn-plum inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                  >
                    <span>
                      {locale === "ta" ? "அனைத்து கோவில்கள்" : "All Temples"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#f4be44]" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </RevealSection>
    </div>
  );
}
