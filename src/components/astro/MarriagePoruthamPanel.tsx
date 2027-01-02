"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Compass,
  Landmark,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { GeoPlaceOption } from "@/app/api/geocode/route";
import { formatNakshatra, formatRashi, type RashiKey } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import type { DeepPoruthamAnalysis } from "@/lib/astro/poruthamDeepAnalysis";
import type { NormalizedPoruthamResult } from "@/lib/astro/prokeralaPorutham";
import { to24HourString, type Meridiem } from "@/lib/astro/timeFormat";
import { TodayPanchangamStrip } from "@/components/astro/PanchangamPanel";
import { AnimatedScoreCounter, RevealSection } from "@/components/ui/MotionPrimitives";

interface PersonFormState {
  name: string;
  date: string;
  hour12: string;
  minute: string;
  period: Meridiem | "";
  place: string;
  country: string;
  precision: "exact" | "approximate" | "unknown";
  geo: GeoPlaceOption | null;
}

interface PersonCalcResult {
  rashi: RashiKey;
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  degreeInSign: number;
  timezone: string;
  precision: "exact" | "approximate" | "unknown";
  uncertainty: {
    uncertain: boolean;
    rashiMayChange?: boolean;
    nakshatraMayChange?: boolean;
    padaMayChange?: boolean;
    alternateRashis?: RashiKey[];
    alternateNakshatras?: string[];
    alternateStarPadas?: string[];
    scanWindowLabelEn?: string | null;
    scanWindowLabelTa?: string | null;
    messageEn: string | null;
    messageTa: string | null;
  };
}

interface ExplainApiResponse {
  source: "workers-ai" | "gemini" | "calculated-analysis";
  aiGenerated: boolean;
  text: string | null;
  analysis: DeepPoruthamAnalysis;
  error?: string;
}

interface PoruthamApiResponse {
  bride: PersonCalcResult;
  groom: PersonCalcResult;
  engine: {
    version: string;
    ayanamsa: string;
    tradition: string;
    nodeType: string;
  };
  porutham: NormalizedPoruthamResult | null;
  error?: string;
  errorCode?: string;
}

const EMPTY_PERSON: PersonFormState = {
  name: "",
  date: "",
  hour12: "",
  minute: "",
  period: "",
  place: "",
  country: "",
  precision: "exact",
  geo: null,
};

const HOURS_12 = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0")
);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);

function PersonFieldsCard({
  titleTa,
  titleEn,
  namePlaceholderTa,
  namePlaceholderEn,
  locale,
  state,
  onChange,
}: {
  titleTa: string;
  titleEn: string;
  namePlaceholderTa: string;
  namePlaceholderEn: string;
  locale: AstroLocale;
  state: PersonFormState;
  onChange: (next: PersonFormState) => void;
}) {
  const [suggestions, setSuggestions] = useState<GeoPlaceOption[]>([]);
  const [showDrop, setShowDrop] = useState(false);
  const [loadingGeo, setLoadingGeo] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (state.geo && state.place === state.geo.place) {
      setSuggestions([]);
      return;
    }
    if (state.place.trim().length < 2) {
      setSuggestions([]);
      setShowDrop(false);
      return;
    }
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoadingGeo(true);
      try {
        const res = await fetch(
          `/api/geocode?q=${encodeURIComponent(state.place.trim())}`,
          { signal: ctrl.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { results?: GeoPlaceOption[] };
        setSuggestions(data.results ?? []);
        setShowDrop((data.results ?? []).length > 0);
      } catch {
        // ignore abort
      } finally {
        setLoadingGeo(false);
      }
    }, 240);
    return () => clearTimeout(timer);
  }, [state.geo, state.place]);

  const inputCls =
    "w-full rounded-xl border border-[#dfd0b8] bg-[#fffdf8] px-3 py-2.5 text-sm text-[#2a1215] placeholder:text-[#9c8674] focus:border-[#c98a1f] focus:outline-none focus:ring-2 focus:ring-[#e4a93c]/30 disabled:cursor-not-allowed disabled:bg-[#f3ece0] disabled:text-[#8c7a6b] disabled:opacity-60";
  const isTimeUnknown = state.precision === "unknown";

  return (
    <div className="temple-card rounded-2xl p-5">
      <h3 className="text-base font-extrabold text-[#3f1452]">
        {locale === "ta" ? `${titleTa} · ${titleEn}` : `${titleEn} · ${titleTa}`}
      </h3>

      <div className="mt-4 space-y-3.5 text-xs">
        <label className="block space-y-1">
          <span className="font-semibold text-[#4a262a]">
            {locale === "ta" ? "பெயர் · Name *" : "Name *"}
          </span>
          <input
            type="text"
            value={state.name}
            onChange={(e) => onChange({ ...state, name: e.target.value })}
            placeholder={locale === "ta" ? namePlaceholderTa : namePlaceholderEn}
            className={inputCls}
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "பிறந்த தேதி · Date *" : "Birth Date *"}
            </span>
            <input
              type="date"
              value={state.date}
              onChange={(e) => onChange({ ...state, date: e.target.value })}
              className={inputCls}
            />
          </label>

          <label className="block space-y-1">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "நேரத் துல்லியம்" : "Time Accuracy"}
            </span>
            <select
              value={state.precision}
              onChange={(e) => {
                const nextPrecision = e.target.value as PersonFormState["precision"];
                onChange({
                  ...state,
                  precision: nextPrecision,
                  ...(nextPrecision === "unknown"
                    ? { hour12: "", minute: "", period: "" }
                    : {}),
                });
              }}
              className={inputCls}
            >
              <option value="exact">
                {locale === "ta" ? "துல்லியம் (Exact)" : "Exact"}
              </option>
              <option value="approximate">
                {locale === "ta" ? "தோராயம் (±60 நி)" : "Approx (±60m)"}
              </option>
              <option value="unknown">
                {locale === "ta" ? "தெரியாது" : "Unknown"}
              </option>
            </select>
          </label>
        </div>

        <div className="space-y-1">
          <span className="font-semibold text-[#4a262a]">
            {isTimeUnknown
              ? locale === "ta"
                ? "பிறந்த நேரம் (தேவையில்லை — தெரியாது)"
                : "Birth Time (Not needed — Unknown)"
              : locale === "ta"
                ? "பிறந்த நேரம் (AM/PM) · Time *"
                : "Birth Time (AM/PM) *"}
          </span>
          <div className="grid grid-cols-3 gap-2">
            <select
              aria-label={`${titleEn} Hour`}
              value={state.hour12}
              disabled={isTimeUnknown}
              onChange={(e) => onChange({ ...state, hour12: e.target.value })}
              className={inputCls}
            >
              <option value="">{locale === "ta" ? "மணி" : "Hour"}</option>
              {HOURS_12.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
            <select
              aria-label={`${titleEn} Minute`}
              value={state.minute}
              disabled={isTimeUnknown}
              onChange={(e) => onChange({ ...state, minute: e.target.value })}
              className={inputCls}
            >
              <option value="">{locale === "ta" ? "நிமி" : "Min"}</option>
              {MINUTES_60.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              aria-label={`${titleEn} AM/PM`}
              value={state.period}
              disabled={isTimeUnknown}
              onChange={(e) =>
                onChange({ ...state, period: e.target.value as Meridiem | "" })
              }
              className={inputCls}
            >
              <option value="">AM/PM</option>
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>
          {isTimeUnknown && (
            <p className="mt-1.5 rounded-lg border border-[#eab308]/60 bg-[#fffbeb] px-2.5 py-1.5 text-[11px] leading-relaxed text-[#78350f]">
              {locale === "ta"
                ? "பிறப்பு நேரம் தெரியாததால் உள்ளீடு தேவையில்லை. அன்றைய நாள் முழுவதும் (00:00–23:59) சந்திர ராசி/நட்சத்திர மாற்றம் சரிபார்க்கப்பட்டு, மதியம் 12:00 PM தற்காலிக அடிப்படையாகப் பயன்படுத்தப்படும்."
                : "No birth time needed. The full calendar day (00:00–23:59) is scanned for Moon Rasi/Nakshatra changes, using 12:00 PM noon as the provisional reference."}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <label className="block space-y-1">
              <span className="font-semibold text-[#4a262a]">
                {locale === "ta" ? "பிறந்த ஊர் · Place *" : "Birth Place *"}
              </span>
              <input
                type="text"
                value={state.place}
                onFocus={() => suggestions.length > 0 && setShowDrop(true)}
                onChange={(e) =>
                  onChange({ ...state, place: e.target.value, geo: null })
                }
                placeholder={locale === "ta" ? "எ.கா. Coimbatore" : "e.g. Coimbatore"}
                className={inputCls}
              />
            </label>
            {loadingGeo && (
              <p className="mt-1 text-[10px] text-[#8c5f15]">
                {locale === "ta" ? "தேடுகிறது…" : "Searching…"}
              </p>
            )}
            {showDrop && suggestions.length > 0 && (
              <ul
                role="listbox"
                className="absolute z-30 mt-1 max-h-48 w-full overflow-auto rounded-xl border border-[#d6b26a] bg-white shadow-xl"
              >
                {suggestions.map((opt) => (
                  <li key={opt.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange({
                          ...state,
                          place: opt.place,
                          country: opt.country || state.country,
                          geo: opt,
                        });
                        setSuggestions([]);
                        setShowDrop(false);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-[#fff5dc]"
                    >
                      <span className="font-semibold text-[#2a1215]">
                        {opt.place}
                      </span>
                      <span className="text-[10px] text-[#7b5720]">
                        {opt.country}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="block space-y-1">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "நாடு · Country *" : "Country *"}
            </span>
            <input
              type="text"
              value={state.country}
              onChange={(e) => onChange({ ...state, country: e.target.value })}
              placeholder={
                locale === "ta" ? "தானாக நிரப்பப்படும்" : "Auto-filled"
              }
              className={inputCls}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

export function MarriagePoruthamPanel({
  locale,
  onNavigateTab,
}: {
  locale: AstroLocale;
  onNavigateTab: (tab: "jathagam" | "kovils" | "panchangam") => void;
}) {
  const [bride, setBride] = useState<PersonFormState>(EMPTY_PERSON);
  const [groom, setGroom] = useState<PersonFormState>(EMPTY_PERSON);
  const [consent, setConsent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<PoruthamApiResponse | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<ExplainApiResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiSectionRef = useRef<HTMLDivElement | null>(null);

  function validatePerson(p: PersonFormState, label: string): string | null {
    if (!p.name.trim()) return `${label}: Name is required`;
    if (!p.date) return `${label}: Birth Date is required`;
    if (p.precision !== "unknown" && (!p.hour12 || !p.minute || !p.period))
      return `${label}: Birth Time (Hour, Min, AM/PM) is required`;
    if (!p.place.trim() || !p.country.trim())
      return `${label}: Birth Place & Country are required`;
    return null;
  }

  async function handleCheckMatch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAiResult(null);
    setAiError(null);

    const bErr = validatePerson(bride, locale === "ta" ? "மணமகள்" : "Bride");
    const gErr = validatePerson(groom, locale === "ta" ? "மணமகன்" : "Groom");
    if (bErr || gErr) {
      setError(bErr ?? gErr);
      return;
    }
    if (!consent) {
      setError(
        locale === "ta"
          ? "பொருத்தம் பார்க்க பிறப்பு நட்சத்திர விவரங்களைச் சரிபார்க்க சம்மதம் அளிக்கவும்."
          : "Please tick the consent box before checking compatibility."
      );
      return;
    }

    const bTime =
      bride.precision === "unknown"
        ? "12:00"
        : to24HourString(bride.hour12, bride.minute, bride.period as Meridiem);
    const gTime =
      groom.precision === "unknown"
        ? "12:00"
        : to24HourString(groom.hour12, groom.minute, groom.period as Meridiem);

    setLoading(true);
    try {
      const res = await fetch("/api/porutham", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bride: {
            name: bride.name.trim(),
            date: bride.date,
            time: bTime,
            place: bride.place.trim(),
            country: bride.country.trim(),
            precision: bride.precision,
            coordinates: bride.geo
              ? {
                  latitude: bride.geo.latitude,
                  longitude: bride.geo.longitude,
                  timezone: bride.geo.timezone,
                }
              : undefined,
          },
          groom: {
            name: groom.name.trim(),
            date: groom.date,
            time: gTime,
            place: groom.place.trim(),
            country: groom.country.trim(),
            precision: groom.precision,
            coordinates: groom.geo
              ? {
                  latitude: groom.geo.latitude,
                  longitude: groom.geo.longitude,
                  timezone: groom.geo.timezone,
                }
              : undefined,
          },
          locale,
          consent: true,
        }),
      });

      const rawText = await res.text();
      let data: PoruthamApiResponse | null = null;
      try {
        data = JSON.parse(rawText) as PoruthamApiResponse;
      } catch {
        setError(
          locale === "ta"
            ? "சர்வரில் தற்காலிகப் பிழை ஏற்பட்டுள்ளது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்."
            : "Temporary server error. Please try again in a moment."
        );
        return;
      }
      setResponse(data);
      if (!res.ok) {
        setError(data.error ?? "Unable to fetch Porutham result.");
      }
    } catch {
      setError(
        locale === "ta"
          ? "இணையப் பிழை. பொருத்தம் கணிக்க முடியவில்லை."
          : "Network error while checking compatibility."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAskAiExplain() {
    if (!response?.porutham) return;
    setAiLoading(true);
    setAiError(null);

    try {
      // Strictly send ONLY calculated values (zero names, DOB, birth time, place, or country!)
      const payload = {
        lang: locale,
        score: response.porutham.score,
        maximumScore: response.porutham.maximumScore,
        results: response.porutham.matches.map((m) => ({
          name: m.name,
          match: m.match,
        })),
        bride: {
          rashi: response.bride.rashi,
          nakshatra: response.bride.nakshatra,
          pada: response.bride.pada,
          uncertain: response.bride.uncertainty.uncertain,
        },
        groom: {
          rashi: response.groom.rashi,
          nakshatra: response.groom.nakshatra,
          pada: response.groom.pada,
          uncertain: response.groom.uncertainty.uncertain,
        },
      };
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as ExplainApiResponse;
      if (!res.ok || !data.analysis) {
        setAiError(
          locale === "ta"
            ? "விளக்கம் இப்போது கிடைக்கவில்லை. கணிக்கப்பட்ட 10 பொருத்த முடிவுகள் பாதுகாப்பாகக் காட்டப்பட்டுள்ளன."
            : data.error ??
              "Explanation is currently unavailable. Your calculated 10 Porutham results remain shown above."
        );
        return;
      }
      setAiResult(data);
      setTimeout(() => {
        aiSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 60);
    } catch {
      setAiError(
        locale === "ta"
          ? "விளக்கச் சேவையுடன் இணைக்க முடியவில்லை."
          : "Unable to reach the explanation service."
      );
    } finally {
      setAiLoading(false);
    }
  }

  const porutham = response?.porutham ?? null;

  return (
    <div className="space-y-6">
      <RevealSection>
        <TodayPanchangamStrip
          locale={locale}
          onOpenFull={() => onNavigateTab("panchangam")}
        />
      </RevealSection>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Form & Quick Links */}
        <div className="space-y-5 lg:col-span-8">
          <div>
            <h2 className="text-2xl font-extrabold text-[#2b1038] sm:text-3xl">
              {locale === "ta" ? "திருமணப் பொருத்தம்" : "Marriage Porutham"}
            </h2>
            <p className="mt-1 text-sm text-[#7b5720]">
              {locale === "ta"
                ? "திருக்கணித (Lahiri) கணிப்பு · 10 பொருத்தம்"
                : "Horoscope matching · 10 Porutham · Thirukanitha (Lahiri)"}
            </p>
          </div>

          <form onSubmit={handleCheckMatch} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <PersonFieldsCard
                titleTa="மணமகள்"
                titleEn="Bride"
                namePlaceholderTa="மணமகள் பெயர்"
                namePlaceholderEn="Bride's name"
                locale={locale}
                state={bride}
                onChange={setBride}
              />
              <PersonFieldsCard
                titleTa="மணமகன்"
                titleEn="Groom"
                namePlaceholderTa="மணமகன் பெயர்"
                namePlaceholderEn="Groom's name"
                locale={locale}
                state={groom}
                onChange={setGroom}
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#e5d2b3] bg-[#fffaf0] p-3.5 text-xs text-[#4a262a]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#3f1452]"
              />
              <span>
                {locale === "ta"
                  ? "பிறப்பு விவரங்களில் இருந்து கணிக்கப்பட்ட சந்திர ராசி, நட்சத்திரம் & பாதம் பாதுகாப்பான சர்வர் பொருத்த சேவை மூலம் சரிபார்க்கப்படும் என்பதை அறிந்து சம்மதிக்கிறேன். (பெயர்கள் மற்றும் பிறப்பு விவரங்கள் AI-க்கு அனுப்பப்படாது.)"
                  : "I consent to processing these birth details securely on the server to calculate Moon Rasi, Nakshatra, Pada, and the 10 Poruthams. (Names and birth details are never sent to AI.)"}
              </span>
            </label>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.99 }}
              className="btn-maroon w-full rounded-2xl px-6 py-4 text-base font-extrabold tracking-wide disabled:opacity-60"
            >
              {loading
                ? locale === "ta"
                  ? "பொருத்தம் கணிக்கப்படுகிறது…"
                  : "Calculating 10 Poruthams…"
                : locale === "ta"
                  ? "பொருத்தம் பார்க்க · Check Match"
                  : "Check Match · பொருத்தம் பார்க்க"}
            </motion.button>
          </form>

          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border-2 border-[#b91c1c]/40 bg-[#fef2f2] p-4 text-sm font-medium text-[#7f1d1d]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Calculated Thirukanitha Star Profiles (always shown after submit) */}
          {response && (
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: locale === "ta" ? "மணமகள் · Bride" : "Bride", data: response.bride },
                { label: locale === "ta" ? "மணமகன் · Groom" : "Groom", data: response.groom },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#e5d2b3] bg-white p-4 text-xs"
                >
                  <p className="font-bold uppercase tracking-wider text-[#8c5f15]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[#2b1038]">
                    {formatRashi(item.data.rashi, locale)} ·{" "}
                    {formatNakshatra(item.data.nakshatra, locale)} (P{item.data.pada})
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6f5748]">
                    {item.data.degreeInSign.toFixed(2)}° · {response.engine.tradition} (Lahiri)
                    {item.data.precision === "unknown"
                      ? locale === "ta"
                        ? " · மதியம் 12:00 PM அடிப்படை"
                        : " · 12:00 PM reference"
                      : ""}
                  </p>
                  {item.data.uncertainty.uncertain && (
                    <div className="mt-2 space-y-1.5 rounded-lg border border-[#eab308] bg-[#fffbeb] px-2.5 py-2 text-[11px] text-[#78350f]">
                      <p className="font-semibold leading-relaxed">
                        ⚠{" "}
                        {locale === "ta"
                          ? item.data.uncertainty.messageTa
                          : item.data.uncertainty.messageEn}
                      </p>
                      {(item.data.uncertainty.alternateNakshatras?.length ?? 0) > 1 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {item.data.uncertainty.alternateNakshatras!.map((star) => (
                            <span
                              key={star}
                              className="rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#78350f] ring-1 ring-[#eab308]/50"
                            >
                              {formatNakshatra(star, locale)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Bottom 3 Quick Navigation Cards */}
          <div className="grid gap-3 pt-1 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigateTab("jathagam")}
              className="temple-card rounded-2xl p-4 text-left"
            >
              <Compass className="h-5 w-5 text-[#c98a1f]" />
              <p className="mt-2 text-sm font-extrabold text-[#2b1038]">
                {locale === "ta" ? "ஜாதகம்" : "Jathagam"}
              </p>
              <p className="mt-0.5 text-xs text-[#6f5748]">
                {locale === "ta" ? "ராசி, நட்சத்திரம், தசை" : "Rasi, Star, Dasha"}
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("kovils")}
              className="temple-card rounded-2xl p-4 text-left"
            >
              <Landmark className="h-5 w-5 text-[#c98a1f]" />
              <p className="mt-2 text-sm font-extrabold text-[#2b1038]">
                {locale === "ta" ? "கோவில் தரிசனம்" : "Temples"}
              </p>
              <p className="mt-0.5 text-xs text-[#6f5748]">
                {locale === "ta" ? "உங்கள் ராசிக்கான கோவில்கள்" : "Rashi & Navagraha Kovils"}
              </p>
            </button>
            <button
              type="button"
              onClick={() => void handleAskAiExplain()}
              disabled={!porutham || aiLoading}
              className="temple-card rounded-2xl p-4 text-left disabled:opacity-60"
            >
              <Sparkles className="h-5 w-5 text-[#c98a1f]" />
              <p className="mt-2 text-sm font-extrabold text-[#2b1038]">
                {locale === "ta" ? "AI விளக்கம்" : "AI Explanation"}
              </p>
              <p className="mt-0.5 text-xs text-[#6f5748]">
                {locale === "ta" ? "எளிய தமிழில் விளக்கம்" : "Simple respectful summary"}
              </p>
            </button>
          </div>
        </div>

        {/* Right: Maroon-Framed Match Result Card */}
        <div className="lg:col-span-4">
          <div className="overflow-hidden rounded-[26px] border-[2px] border-[#3f1452] bg-[#fffcf7] shadow-2xl">
            <div className="bg-gradient-to-r from-[#240a34] via-[#3f1452] to-[#531c68] px-5 py-4 text-white">
              <p className="text-lg font-extrabold">
                {locale === "ta" ? "பொருத்த முடிவு" : "Match Result"}
              </p>
              <p className="text-xs text-[#f4cf77]">
                {porutham
                  ? locale === "ta"
                    ? "திருக்கணித கணிப்பு · 10 பொருத்த முடிவு"
                    : "Thirukanitha 10-Porutham Result"
                  : locale === "ta"
                    ? "இருவரின் விவரங்களை உள்ளிட்டுக் கணிக்கவும்"
                    : "Enter both details to check 10 Poruthams"}
              </p>
            </div>
            <div className="h-1 bg-[#d8a23b]" />

            <div className="p-5">
              {!porutham ? (
                <div className="py-10 text-center text-sm text-[#6f5748]">
                  <p className="text-4xl font-extrabold text-[#d8c4a8]">— / 10</p>
                  <p className="mt-3 text-xs leading-relaxed">
                    {locale === "ta"
                      ? "தினம், கணம், மகேந்திரம், ஸ்திரீ தீர்க்கம், யோனி, ராசி, ராசி அதிபதி, வசியம், ரஜ்ஜு, வேதை ஆகிய 10 பொருத்தங்களும் இங்கு காட்டப்படும்."
                      : "All 10 Poruthams (Dinam, Ganam, Mahendram, Sthree Deergham, Yoni, Rasi, Rasiyathipathi, Vasyam, Rajju, Vedhai) will appear here with full explanations."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-5xl font-extrabold text-[#3f1452]">
                      <AnimatedScoreCounter
                        value={porutham.score}
                        max={porutham.maximumScore}
                      />
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#6f5748]">
                      {porutham.messageDescription}
                    </p>
                    <span className="mt-2 inline-block rounded-full bg-[#f6effa] px-3 py-0.5 text-[11px] font-bold text-[#3f1452]">
                      {locale === "ta"
                        ? `${porutham.matchedCount} / 10 பொருத்தங்கள் பொருந்தும்`
                        : `${porutham.matchedCount} / 10 poruthams matched`}
                    </span>
                  </div>

                  {/* Separate Rajju & Vedhai Warnings with detailed reasoning */}
                  <div className="space-y-2.5">
                    {[porutham.rajjuWarning, porutham.vedhaiWarning].map((warn) => (
                      <div
                        key={warn.kind}
                        className={`rounded-xl border px-3.5 py-3 text-xs ${
                          warn.active
                            ? "border-[#b91c1c] bg-[#fef2f2] text-[#7f1d1d]"
                            : "border-[#15803d]/40 bg-[#f0fdf4] text-[#14532d]"
                        }`}
                      >
                        <p className="flex items-center gap-1.5 font-extrabold">
                          <ShieldAlert className="h-4 w-4 shrink-0" />
                          <span>
                            {locale === "ta" ? warn.titleTa : warn.titleEn}
                          </span>
                        </p>
                        <p className="mt-1 text-[11px] font-semibold opacity-90">
                          {warn.comparisonBasis}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed">
                          {warn.detail}
                        </p>
                        {warn.active && (
                          <p className="mt-1.5 border-t border-current/20 pt-1.5 text-[11px] italic">
                            {warn.guidance}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* 10 Tap-to-Expand Porutham Rows */}
                  <div className="divide-y divide-[#ede1cd] border-t border-[#ede1cd]">
                    {porutham.matches.map((item) => {
                      const open = expandedRow === item.name;
                      return (
                        <div key={item.name}>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedRow(open ? null : item.name)
                            }
                            className="flex w-full items-center justify-between gap-2 py-2.5 text-left transition hover:bg-[#fff7e6]"
                          >
                            <div>
                              <p className="text-sm font-bold text-[#2a1215]">
                                {locale === "ta" ? item.nameTa : item.name}
                              </p>
                              <p className="text-[11px] text-[#7b5720]">
                                {locale === "ta" ? item.name : item.nameTa}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {item.match ? (
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#166534]">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {locale === "ta" ? "பொருந்தும்" : "Match"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#991b1b]">
                                  <XCircle className="h-3.5 w-3.5" />
                                  {locale === "ta" ? "இல்லை" : "No Match"}
                                </span>
                              )}
                              <ChevronDown
                                className={`h-4 w-4 text-[#8c5f15] transition ${
                                  open ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                          </button>
                          <AnimatePresence initial={false}>
                            {open && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22 }}
                                className="overflow-hidden"
                              >
                                <div className="mb-3 space-y-2 rounded-xl border border-[#ebd8b5] bg-[#fdf6eb] p-3.5 text-[11.5px] leading-relaxed text-[#3b1c47]">
                                  {/* Bride vs Groom compared values */}
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                    <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-[#3f1452] ring-1 ring-[#e2d0b4]">
                                      {locale === "ta" ? "மணமகள்:" : "Bride:"}{" "}
                                      <strong className="font-bold">{item.brideValue}</strong>
                                    </span>
                                    <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-[#3f1452] ring-1 ring-[#e2d0b4]">
                                      {locale === "ta" ? "மணமகன்:" : "Groom:"}{" "}
                                      <strong className="font-bold">{item.groomValue}</strong>
                                    </span>
                                  </div>

                                  {/* Exact count / pair compared */}
                                  <p className="font-bold text-[#5e2a70]">
                                    {item.comparisonBasis}
                                  </p>

                                  {/* What this porutham means */}
                                  <p>
                                    <strong className="text-[#2b1038]">
                                      {locale === "ta" ? "பொருள்: " : "Meaning: "}
                                    </strong>
                                    {item.meaning}
                                  </p>

                                  {/* Why it matched or did not match */}
                                  <div
                                    className={`rounded-lg border px-2.5 py-2 ${
                                      item.match
                                        ? "border-[#15803d]/30 bg-[#f0fdf4] text-[#14532d]"
                                        : "border-[#b91c1c]/30 bg-[#fef2f2] text-[#7f1d1d]"
                                    }`}
                                  >
                                    <strong>
                                      {item.match
                                        ? locale === "ta"
                                          ? "ஏன் பொருந்துகிறது: "
                                          : "Why it matches: "
                                        : locale === "ta"
                                          ? "ஏன் பொருந்தவில்லை: "
                                          : "Why it does not match: "}
                                    </strong>
                                    {item.reason}
                                  </div>

                                  {/* Calm traditional guidance */}
                                  <p className="text-[11px] text-[#5e4268]">
                                    <strong className="text-[#3f1452]">
                                      {locale === "ta" ? "வழிகாட்டுதல்: " : "Guidance: "}
                                    </strong>
                                    {item.guidance}
                                  </p>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  {/* AI விளக்கம் Button (sends ONLY calculated values — zero PII) */}
                  <button
                    type="button"
                    onClick={() => void handleAskAiExplain()}
                    disabled={aiLoading}
                    className="btn-maroon inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4 text-[#f4cf77]" />
                    <span>
                      {aiLoading
                        ? locale === "ta"
                          ? "விரிவான விளக்கம் தயாராகிறது…"
                          : "Preparing full explanation…"
                        : locale === "ta"
                          ? "AI விளக்கம்"
                          : "AI விளக்கம் · Explain"}
                    </span>
                  </button>

                  {aiError && (
                    <p className="rounded-xl border border-[#eab308] bg-[#fffbeb] p-3 text-xs text-[#78350f]">
                      {aiError}
                    </p>
                  )}
                  {aiResult && (
                    <button
                      type="button"
                      onClick={() =>
                        aiSectionRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        })
                      }
                      className="w-full rounded-xl border border-[#d6b26a] bg-[#fff8e8] px-3 py-2 text-center text-xs font-bold text-[#3f1452] hover:bg-[#fef0cc]"
                    >
                      {locale === "ta"
                        ? "கீழே முழு விளக்கம் தயாராக உள்ளது ↓"
                        : "Full explanation shown below ↓"}
                    </button>
                  )}

                  <p className="text-center text-[10px] text-[#7b5720]">
                    {locale === "ta"
                      ? "பாரம்பரிய வழிகாட்டுதல் மட்டுமே · Traditional guidance only"
                      : "Traditional guidance only · Not a guarantee or medical advice"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Spacious AI விளக்கம் & Deep Analysis Panel */}
      <div ref={aiSectionRef} className="scroll-mt-6">
        {aiLoading && (
          <div className="temple-card rounded-[26px] border-2 border-[#d6b26a] bg-[#fffcf7] p-6 text-center text-sm font-semibold text-[#3f1452]">
            <Sparkles className="mx-auto mb-2 h-6 w-6 animate-pulse text-[#c98a1f]" />
            {locale === "ta"
              ? "10 பொருத்தங்கள், பொருந்தாத காரணங்கள் மற்றும் முக்கியக் கிரகங்களின் தாக்கத்தைத் தொகுக்கிறது…"
              : "Synthesizing matched strengths, caution areas, and key planetary influences…"}
          </div>
        )}

        {aiResult && !aiLoading && (
          <RevealSection>
            <div className="overflow-hidden rounded-[26px] border-2 border-[#3f1452] bg-[#fffcf7] shadow-2xl">
              {/* Header */}
              <div className="bg-gradient-to-r from-[#240a34] via-[#3f1452] to-[#531c68] px-6 py-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-[#f4cf77]" />
                    <h3 className="text-lg font-extrabold sm:text-xl">
                      {locale === "ta"
                        ? "AI விளக்கம் · முழுமையான பொருத்த அலசல்"
                        : "AI Explanation · Detailed Match Breakdown"}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f4cf77]/20 px-3 py-1 text-[11px] font-bold text-[#ffe49c] ring-1 ring-[#f4cf77]/40">
                    {aiResult.aiGenerated
                      ? locale === "ta"
                        ? "AI உருவாக்கிய விளக்கம்"
                        : "AI-generated explanation"
                      : locale === "ta"
                        ? "கணிப்பு அடிப்படையிலான விரிவான விளக்கம்"
                        : "Detailed Chart-Based Analysis"}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold text-[#ffe8ad]">
                  {aiResult.analysis.headline}
                </p>
              </div>
              <div className="h-1 bg-[#d8a23b]" />

              <div className="space-y-6 p-5 sm:p-6">
                {/* Overview Summary */}
                <div
                  className={`rounded-2xl border p-4 text-sm leading-relaxed ${
                    aiResult.analysis.scoreBand === "strong"
                      ? "border-[#15803d]/35 bg-[#f0fdf4] text-[#14532d]"
                      : aiResult.analysis.scoreBand === "balanced"
                        ? "border-[#d6b26a] bg-[#fff9eb] text-[#3b1c47]"
                        : "border-[#b91c1c]/35 bg-[#fef2f2] text-[#7f1d1d]"
                  }`}
                >
                  <p className="font-bold">
                    {locale === "ta"
                      ? "ஏன் இந்தப் பொருத்தம் இப்படி உள்ளது?"
                      : "Why this match reads this way"}
                  </p>
                  <p className="mt-1.5">{aiResult.analysis.overview}</p>
                </div>

                {/* Optional Live AI Narrative (only when Workers AI / Gemini replied) */}
                {aiResult.aiGenerated && aiResult.text && (
                  <div className="rounded-2xl border border-[#d6b26a] bg-[#fff8e8] p-4 text-sm leading-relaxed text-[#2a1215]">
                    <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#3f1452] px-2.5 py-0.5 text-[11px] font-bold text-[#ffe49c]">
                      <Sparkles className="h-3 w-3" />
                      <span>
                        {locale === "ta"
                          ? "எளிய நடையில் AI சுருக்கம்"
                          : "Plain-language AI summary"}
                      </span>
                    </p>
                    <p className="whitespace-pre-line">{aiResult.text}</p>
                  </div>
                )}

                {/* Strengths vs Areas Needing Attention */}
                <div className="grid gap-4 lg:grid-cols-2">
                  {/* What Works Well */}
                  <div className="rounded-2xl border border-[#15803d]/35 bg-[#f0fdf4] p-4">
                    <h4 className="flex items-center gap-2 text-sm font-extrabold text-[#166534]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        {locale === "ta"
                          ? `பொருந்தும் பலங்கள் (${aiResult.analysis.strengths.length})`
                          : `What Works Well (${aiResult.analysis.strengths.length})`}
                      </span>
                    </h4>
                    {aiResult.analysis.strengths.length === 0 ? (
                      <p className="mt-2 text-xs text-[#14532d]/80">
                        {locale === "ta"
                          ? "எந்தப் பொருத்தமும் பொருந்தவில்லை; முழு D1/D9 ஜாதக ஆய்வு அவசியம்."
                          : "No individual poruthams matched here; full D1/D9 chart review is essential."}
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#14532d]">
                        {aiResult.analysis.strengths.map((s) => (
                          <li
                            key={s.name}
                            className="rounded-xl border border-[#15803d]/20 bg-white/80 p-3"
                          >
                            <p className="font-extrabold text-[#166534]">{s.name}</p>
                            <p className="mt-1">{s.summary}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Areas Needing Attention */}
                  <div className="rounded-2xl border border-[#b91c1c]/35 bg-[#fef2f2] p-4">
                    <h4 className="flex items-center gap-2 text-sm font-extrabold text-[#991b1b]">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>
                        {locale === "ta"
                          ? `கவனிக்க வேண்டியவை (${aiResult.analysis.watchouts.length})`
                          : `Areas Needing Patience / Review (${aiResult.analysis.watchouts.length})`}
                      </span>
                    </h4>
                    {aiResult.analysis.watchouts.length === 0 ? (
                      <p className="mt-2 text-xs text-[#166534]">
                        {locale === "ta"
                          ? "10 பொருத்தங்களும் நன்றாகப் பொருந்துகின்றன."
                          : "All 10 poruthams match cleanly."}
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#7f1d1d]">
                        {aiResult.analysis.watchouts.map((w) => (
                          <li
                            key={w.name}
                            className={`rounded-xl border p-3 ${
                              w.critical
                                ? "border-[#b91c1c] bg-white font-medium"
                                : "border-[#b91c1c]/20 bg-white/80"
                            }`}
                          >
                            <p className="flex items-center gap-1.5 font-extrabold text-[#991b1b]">
                              {w.critical && <ShieldAlert className="h-3.5 w-3.5 shrink-0" />}
                              <span>{w.name}</span>
                              {w.critical && (
                                <span className="rounded-full bg-[#b91c1c] px-2 py-0.5 text-[10px] font-bold text-white">
                                  {locale === "ta" ? "முக்கியம்" : "Key Check"}
                                </span>
                              )}
                            </p>
                            <p className="mt-1">{w.summary}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Key Planets That Matter Most */}
                <div className="space-y-3">
                  <h4 className="text-base font-extrabold text-[#2b1038]">
                    {locale === "ta"
                      ? "முக்கியப் பங்கு வகிக்கும் கிரகங்கள் (Which Planets Matter Most)"
                      : "Key Planets That Matter Most"}
                  </h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {aiResult.analysis.keyPlanets.map((kp) => (
                      <div
                        key={kp.planet}
                        className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                          kp.tone === "positive"
                            ? "border-[#15803d]/35 bg-[#f0fdf4] text-[#14532d]"
                            : kp.tone === "attention"
                              ? "border-[#d97706]/45 bg-[#fffbeb] text-[#78350f]"
                              : "border-[#e2d0b4] bg-[#fdf6eb] text-[#3b1c47]"
                        }`}
                      >
                        <p className="text-sm font-extrabold">{kp.planet}</p>
                        <p className="mt-0.5 text-[11px] font-bold opacity-85">
                          {kp.role}
                        </p>
                        <p className="mt-2">{kp.impact}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Steps */}
                <div className="rounded-2xl border border-[#e2d0b4] bg-[#fffaf0] p-4">
                  <h4 className="text-sm font-extrabold text-[#3f1452]">
                    {locale === "ta"
                      ? "அடுத்த கட்ட வழிகாட்டுதல்"
                      : "Practical Next Steps"}
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#4a262a]">
                    {aiResult.analysis.nextSteps.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="mt-0.5 text-[#c98a1f]">•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="text-center text-[11px] text-[#7b5720]">
                  {aiResult.analysis.disclaimer}
                </p>
              </div>
            </div>
          </RevealSection>
        )}
      </div>
    </div>
  );
}
