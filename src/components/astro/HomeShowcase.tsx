"use client";

import React from "react";
import { motion } from "framer-motion";
import { RASHI_ORDER, type RashiKey } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { GrahaKey } from "@/lib/astro/types";
import { TodayPanchangamStrip } from "@/components/astro/PanchangamPanel";
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

const NAVAGRAHA_ORBS: Array<{
  key: GrahaKey;
  en: string;
  ta: string;
  gradient: string;
  glow: string;
  ring?: boolean;
}> = [
  {
    key: "sun",
    en: "Sun",
    ta: "சூரியன்",
    gradient: "radial-gradient(circle at 32% 30%, #ffe680, #f59e0b 55%, #b45309 100%)",
    glow: "rgba(245, 158, 11, 0.45)",
  },
  {
    key: "moon",
    en: "Moon",
    ta: "சந்திரன்",
    gradient: "radial-gradient(circle at 32% 28%, #ffffff, #dbe4f0 58%, #94a3b8 100%)",
    glow: "rgba(226, 232, 240, 0.45)",
  },
  {
    key: "mars",
    en: "Mars",
    ta: "செவ்வாய்",
    gradient: "radial-gradient(circle at 32% 30%, #fb923c, #dc4f2d 55%, #8c2614 100%)",
    glow: "rgba(220, 79, 45, 0.45)",
  },
  {
    key: "mercury",
    en: "Mercury",
    ta: "புதன்",
    gradient: "radial-gradient(circle at 32% 30%, #86efac, #22c55e 58%, #15803d 100%)",
    glow: "rgba(34, 197, 94, 0.42)",
  },
  {
    key: "jupiter",
    en: "Jupiter",
    ta: "குரு",
    gradient: "radial-gradient(circle at 32% 30%, #fef08a, #eab308 56%, #a16207 100%)",
    glow: "rgba(234, 179, 8, 0.45)",
  },
  {
    key: "venus",
    en: "Venus",
    ta: "சுக்கிரன்",
    gradient: "radial-gradient(circle at 32% 30%, #fbcfe8, #f472b6 58%, #be185d 100%)",
    glow: "rgba(244, 114, 182, 0.42)",
  },
  {
    key: "saturn",
    en: "Saturn",
    ta: "சனி",
    gradient: "radial-gradient(circle at 32% 30%, #93c5fd, #3b5ba5 58%, #1e2d5a 100%)",
    glow: "rgba(96, 165, 250, 0.45)",
    ring: true,
  },
  {
    key: "rahu",
    en: "Rahu",
    ta: "ராகு",
    gradient: "radial-gradient(circle at 32% 30%, #cbd5e1, #64748b 58%, #334155 100%)",
    glow: "rgba(100, 116, 139, 0.45)",
  },
  {
    key: "ketu",
    en: "Ketu",
    ta: "கேது",
    gradient: "radial-gradient(circle at 32% 30%, #d6b69b, #8b6a50 58%, #4a3525 100%)",
    glow: "rgba(139, 106, 80, 0.45)",
  },
];

const RASHI_GLYPHS: Record<RashiKey, { symbol: string; en: string; ta: string }> = {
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
  onSelectGraha: (graha: GrahaKey) => void;
  onSelectRashi: (rashi: RashiKey) => void;
  onOpenKattam: () => void;
  onOpenPorutham: () => void;
  onOpenPanchangam: () => void;
}

export function HomeShowcase({
  locale,
  onSelectGraha,
  onSelectRashi,
  onOpenKattam,
  onOpenPorutham,
  onOpenPanchangam,
}: HomeShowcaseProps) {
  return (
    <div className="space-y-7">
      {/* Live Today's Panchangam Strip (verified Thirukanitha engine) */}
      <RevealSection delay={0.04}>
        <TodayPanchangamStrip
          locale={locale}
          onOpenFull={onOpenPanchangam}
        />
      </RevealSection>

      {/* Deep Navy-Indigo Navagrahas Band */}
      <RevealSection delay={0.06}>
        <section className="navagraha-band rounded-3xl px-5 py-7 text-white sm:px-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold tracking-wide text-[#f6e8c3] sm:text-2xl">
              {locale === "ta" ? "நவக்கிரகங்கள்" : "Navagrahas"}
            </h2>
            <p className="text-xs text-[#c7cde8]">
              {locale === "ta"
                ? "விவரம் & கோவிலைக் காண கிரகத்தைத் தட்டவும்"
                : "Tap any planet to view details & temple"}
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-5 lg:grid-cols-9">
            {NAVAGRAHA_ORBS.map((orb, idx) => (
              <StaggerItem key={orb.key}>
                <motion.button
                  type="button"
                  onClick={() => onSelectGraha(orb.key)}
                  whileHover={{ y: -6, scale: 1.08 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  className="group flex w-full flex-col items-center gap-2.5 focus:outline-none"
                >
                  <motion.div
                    animate={{ y: [0, idx % 2 === 0 ? -5 : -3, 0] }}
                    transition={{
                      duration: 3.6 + (idx % 3) * 0.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: idx * 0.14,
                    }}
                    className="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16"
                  >
                    <div
                      className="h-12 w-12 rounded-full sm:h-14 sm:w-14"
                      style={{
                        background: orb.gradient,
                        boxShadow: `0 0 22px -2px ${orb.glow}, inset -6px -8px 14px rgba(0,0,0,0.28)`,
                      }}
                    />
                    {orb.ring && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute h-5 w-20 -rotate-12 rounded-[100%] border-[3px] border-[#e8cf8e]/85"
                        style={{
                          boxShadow: "0 0 12px rgba(232,207,142,0.5)",
                        }}
                      />
                    )}
                  </motion.div>
                  <span className="text-center text-xs font-semibold text-[#f3e9d2] transition group-hover:text-[#f4cf77] sm:text-sm">
                    {locale === "ta" ? orb.ta : orb.en}
                  </span>
                </motion.button>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </RevealSection>

      {/* 12 Rashis Grid (6 x 2 on desktop, responsive stack on phones) */}
      <RevealSection delay={0.08}>
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#460b14] sm:text-2xl">
              {locale === "ta" ? "12 ராசிகள்" : "12 Rashis"}
            </h2>
            <p className="text-xs font-medium text-[#7b5720]">
              {locale === "ta"
                ? "ராசிக்குரிய திருக்கோவிலைக் காணத் தட்டவும்"
                : "Tap any Rashi to view its temple"}
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {RASHI_ORDER.map((rashi) => {
              const meta = RASHI_GLYPHS[rashi];
              return (
                <StaggerItem key={rashi}>
                  <motion.button
                    type="button"
                    onClick={() => onSelectRashi(rashi)}
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="temple-card flex w-full flex-col items-center justify-center rounded-2xl px-3 py-5 text-center"
                  >
                    <span
                      aria-hidden="true"
                      className="text-3xl leading-none text-[#c98a1f]"
                    >
                      {meta.symbol}
                    </span>
                    <span className="mt-2.5 text-sm font-bold text-[#460b14]">
                      {locale === "ta" ? meta.ta : meta.en}
                    </span>
                  </motion.button>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>
      </RevealSection>

      {/* Bottom Two Quick-Action Feature Cards */}
      <RevealSection delay={0.1}>
        <div className="grid gap-4 md:grid-cols-2">
          <motion.button
            type="button"
            onClick={onOpenKattam}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.985 }}
            className="temple-card flex items-center gap-5 rounded-2xl p-6 text-left"
          >
            {/* South Indian Mini Rasi Kattam Icon */}
            <svg
              width="78"
              height="78"
              viewBox="0 0 80 80"
              className="shrink-0"
              aria-hidden="true"
            >
              <rect
                x="2"
                y="2"
                width="76"
                height="76"
                rx="6"
                fill="#fdf5e0"
                stroke="#b78a3a"
                strokeWidth="2.5"
              />
              {/* 4x4 grid lines with hollow center */}
              <line x1="21" y1="2" x2="21" y2="78" stroke="#b78a3a" strokeWidth="1.5" />
              <line x1="59" y1="2" x2="59" y2="78" stroke="#b78a3a" strokeWidth="1.5" />
              <line x1="2" y1="21" x2="78" y2="21" stroke="#b78a3a" strokeWidth="1.5" />
              <line x1="2" y1="59" x2="78" y2="59" stroke="#b78a3a" strokeWidth="1.5" />
              <line x1="40" y1="2" x2="40" y2="21" stroke="#b78a3a" strokeWidth="1.5" />
              <line x1="40" y1="59" x2="40" y2="78" stroke="#b78a3a" strokeWidth="1.5" />
              <line x1="2" y1="40" x2="21" y2="40" stroke="#b78a3a" strokeWidth="1.5" />
              <line x1="59" y1="40" x2="78" y2="40" stroke="#b78a3a" strokeWidth="1.5" />
              <rect x="21.5" y="21.5" width="37" height="37" fill="#ffffff" />
            </svg>

            <div>
              <h3 className="text-xl font-extrabold text-[#460b14]">
                {locale === "ta" ? "ராசிக் கட்டம்" : "Rasi Kattam"}
              </h3>
              <p className="mt-1 text-sm text-[#6f5748]">
                {locale === "ta"
                  ? "உங்கள் கிரக நிலைகளை எளிதாகப் பாருங்கள்"
                  : "Explore planetary positions in South & North Indian charts"}
              </p>
            </div>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenPorutham}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.985 }}
            className="temple-card flex items-center gap-5 rounded-2xl p-6 text-left"
          >
            {/* Golden Sacred Diya Lamp Icon */}
            <svg
              width="78"
              height="78"
              viewBox="0 0 80 80"
              className="animate-diya-glow shrink-0"
              aria-hidden="true"
            >
              <path
                d="M40 12 C49 26 52 34 40 42 C28 34 31 26 40 12 Z"
                fill="#f4b942"
              />
              <path
                d="M40 20 C44 28 45 33 40 37 C35 33 36 28 40 20 Z"
                fill="#fff2b2"
              />
              <path
                d="M12 45 Q40 48 68 45 C65 62 52 67 40 67 C28 67 15 62 12 45 Z"
                fill="#c98a1f"
              />
              <ellipse cx="40" cy="45" rx="28" ry="4.5" fill="#e6b146" />
              <rect x="29" y="65" width="22" height="5" rx="2.5" fill="#a87015" />
            </svg>

            <div>
              <h3 className="text-xl font-extrabold text-[#460b14]">
                {locale === "ta" ? "திருமணப் பொருத்தம்" : "Marriage Porutham"}
              </h3>
              <p className="mt-1 text-sm text-[#6f5748]">
                {locale === "ta"
                  ? "மணமகள் · மணமகன் – 10 பொருத்தம்"
                  : "Bride & Groom · 10 Porutham check with AI விளக்கம்"}
              </p>
            </div>
          </motion.button>
        </div>
      </RevealSection>
    </div>
  );
}
