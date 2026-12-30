"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Sparkles, X } from "lucide-react";
import type { BirthLocationInput } from "@/components/astro/BirthInputForm";
import { formatGraha, formatNakshatra, formatRashi } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload } from "@/lib/astro/types";

interface AstroAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  chart: ChartPayload;
  chartHash: string;
  location: BirthLocationInput;
  locale: AstroLocale;
  focusGraha?: string;
}

interface AssistantResult {
  source: "gemini" | "fallback";
  cached?: boolean;
  headline: string;
  directAnswer: string;
  verifiedFacts: string[];
  actionChecklist: string[];
  avoidChecklist: string[];
  disclaimer: string;
  readingDateLocal: string;
  localTimeHHMM?: string;
}

export function AstroAssistantDrawer({
  open,
  onClose,
  chart,
  chartHash,
  location,
  locale,
  focusGraha,
}: AstroAssistantDrawerProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AssistantResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const chips =
    locale === "ta"
      ? [
          "எந்த வயதில் திருமணம் நடக்கும்?",
          "எனக்கு இப்போது 7.5 சனி இருக்கிறதா?",
          "இன்றைய சுப நேரம் எப்போது?",
          focusGraha
            ? `${formatGraha(focusGraha as never, "ta")} நிலை பற்றி விளக்கவும்`
            : "திருமணப் பொருத்தம் & 7-ம் வீடு பலன் என்ன?",
        ]
      : [
          "What age does my chart indicate for marriage?",
          "Do I have 7.5 Shani / Sade Sati right now?",
          "When is today's best Shubha window?",
          focusGraha
            ? `Explain ${formatGraha(focusGraha as never, "en")} in my chart`
            : "What do my 7th house & partner Rashis show?",
        ];

  async function askAssistant(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setQuestion(trimmed);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chartHash,
          question: trimmed,
          locale,
          country: location.country,
          place: location.place,
          timezone: location.timezone,
          focusGraha,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Request failed");
        return;
      }
      setResult(data as AssistantResult);
    } catch {
      setError(locale === "ta" ? "இணைப்புப் பிழை" : "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-blue-950/55 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={locale === "ta" ? "ஜோதிட உதவியாளர்" : "Astro Assist"}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 290, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[90dvh] w-full flex-col self-end rounded-t-2xl border-l-4 border-yellow-400 bg-white text-slate-900 shadow-2xl lg:h-full lg:max-w-[430px] lg:self-auto lg:rounded-none"
          >
            {/* Blue Header */}
            <div className="flex items-start justify-between gap-3 bg-blue-900 px-5 py-4 text-white">
              <div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-yellow-300" />
                  <h2 className="text-base font-extrabold text-yellow-300">
                    {locale === "ta" ? "ஜோதிட உதவியாளர்" : "Astro Assist"}
                  </h2>
                </div>
                <p className="mt-1 text-[11px] font-medium text-blue-100">
                  {formatRashi(chart.core.rashi.name, locale)} ·{" "}
                  {formatNakshatra(chart.core.nakshatra.name, locale)} P
                  {chart.core.nakshatra.pada} ·{" "}
                  {formatRashi(chart.core.lagna.rashi, locale)}
                </p>
                <p className="text-[11px] text-blue-200">
                  {location.place}, {location.country} ({location.timezone}) ·{" "}
                  {chart.meta.timePrecision}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close assistant"
                className="rounded-lg border border-blue-700 bg-blue-800 p-1.5 text-white hover:bg-blue-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto bg-blue-50/40 px-5 py-4">
              <div className="flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void askAssistant(chip)}
                    className="rounded-full border border-blue-300 bg-white px-3 py-1.5 text-left text-xs font-semibold text-blue-900 shadow-sm transition hover:border-yellow-500 hover:bg-yellow-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {loading && (
                <div className="rounded-xl border border-blue-200 bg-white p-4 text-xs font-medium text-blue-800">
                  {locale === "ta"
                    ? "இடம் சரிபார்க்கப்படுகிறது → கோச்சாரம் & தசை ஆய்வு → பதில் தயாராகிறது..."
                    : "Resolving chart facts → Checking Gochara & Dasha → Synthesizing answer..."}
                </div>
              )}

              {error && (
                <div className="rounded-xl border-2 border-yellow-500 bg-yellow-50 p-3 text-xs font-semibold text-blue-950">
                  {error}
                </div>
              )}

              {result && !loading && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-blue-200 bg-white p-3.5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                        {locale === "ta"
                          ? "உறுதிப்படுத்தப்பட்ட ஜாதகத் தகவல்கள்"
                          : "Verified Chart Facts"}
                      </p>
                      <span className="font-mono text-[10px] font-semibold text-blue-900">
                        {result.readingDateLocal}
                        {result.localTimeHHMM ? ` · ${result.localTimeHHMM}` : ""}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-700">
                      {result.verifiedFacts.map((fact) => (
                        <li key={fact}>• {fact}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border-2 border-yellow-400 bg-yellow-50 p-4">
                    <h3 className="text-sm font-extrabold text-blue-950">
                      {result.headline}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-800 sm:text-sm">
                      {result.directAnswer}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-blue-200 bg-white p-3">
                      <p className="text-[11px] font-bold uppercase text-blue-800">
                        {locale === "ta" ? "செய்ய வேண்டியவை" : "Do"}
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                        {result.actionChecklist.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-yellow-400 bg-yellow-50/70 p-3">
                      <p className="text-[11px] font-bold uppercase text-blue-950">
                        {locale === "ta" ? "தவிர்க்க வேண்டியவை" : "Defer"}
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                        {result.avoidChecklist.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    {result.disclaimer}
                  </p>
                </div>
              )}
            </div>

            {/* Sticky Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askAssistant(question);
              }}
              className="border-t border-blue-200 bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    locale === "ta"
                      ? "திருமண வயது, சனி, முகூர்த்தம் பற்றி கேட்க..."
                      : "Ask about marriage age, transits, or Muhurta..."
                  }
                  className="flex-1 rounded-xl border border-blue-200 bg-blue-50/40 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-yellow-200 sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="btn-blue inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-40 sm:text-sm"
                >
                  <Send className="h-3.5 w-3.5 text-yellow-300" />
                  <span>{locale === "ta" ? "அனுப்பு" : "Ask"}</span>
                </button>
              </div>
            </form>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
