"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Calendar,
  CalendarDays,
  Clock,
  Info,
  MapPin,
  Moon,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import type { AstroLocale } from "@/lib/astro/locale";
import type { ChartPayload } from "@/lib/astro/types";
import { RevealSection } from "@/components/ui/MotionPrimitives";

type PanchangamData = ChartPayload["panchang"];

interface TodayPanchangamStripProps {
  locale: AstroLocale;
  place?: string;
  lat?: number;
  lon?: number;
  tz?: string;
  onOpenFull?: () => void;
}

export function useTodayPanchangam(params?: {
  place?: string;
  lat?: number;
  lon?: number;
  tz?: string;
}) {
  const place = params?.place ?? "Coimbatore, Tamil Nadu";
  const lat = params?.lat ?? 11.0168;
  const lon = params?.lon ?? 76.9558;
  const tz = params?.tz ?? "Asia/Kolkata";

  const [data, setData] = useState<PanchangamData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const q = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
          tz,
          place,
        });
        const res = await fetch(`/api/panchangam?${q.toString()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { panchangam: PanchangamData };
        if (!cancelled) setData(json.panchangam);
      } catch {
        if (!cancelled) {
          setError("Unable to load today's Panchangam right now.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [lat, lon, place, tz]);

  return { data, loading, error };
}

function format12h(hhmm: string | null | undefined): string {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return "—";
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function TodayPanchangamStrip({
  locale,
  place = "Coimbatore, Tamil Nadu",
  lat = 11.0168,
  lon = 76.9558,
  tz = "Asia/Kolkata",
  onOpenFull,
}: TodayPanchangamStripProps) {
  const { data, loading, error } = useTodayPanchangam({ place, lat, lon, tz });

  if (loading) {
    return (
      <div className="panchangam-strip animate-pulse rounded-[28px] px-6 py-4 text-xs font-semibold text-[#3f1452]">
        {locale === "ta"
          ? "இன்றைய பஞ்சாங்கம் கணிக்கப்படுகிறது…"
          : "Calculating today's Panchangam…"}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="panchangam-strip rounded-[28px] px-6 py-3.5 text-xs font-semibold text-[#7f1d1d]">
        {locale === "ta"
          ? "இன்றைய பஞ்சாங்கத் தகவலை ஏற்ற முடியவில்லை."
          : error ?? "Panchangam unavailable."}
      </div>
    );
  }

  const cityShort = place.split(",")[0];
  const tamilDateText = data.tamilDate
    ? locale === "ta"
      ? `${data.tamilDate.monthTa} ${data.tamilDate.day}`
      : `${data.tamilDate.monthEn} ${data.tamilDate.day}`
    : data.dateLocal;

  const tithiEnd = format12h(data.angam?.tithi.endLocal);
  const nakEnd = format12h(data.angam?.nakshatra.endLocal);

  return (
    <div className="panchangam-strip rounded-[26px] px-4 py-3.5 sm:rounded-full sm:px-6 sm:py-3">
      <div className="grid grid-cols-2 items-center gap-3.5 sm:grid-cols-2 lg:flex lg:justify-between lg:gap-4">
        {/* Today / Tamil Date */}
        <div className="flex items-start gap-2.5 lg:pr-4">
          <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#3f1452]" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#3f1452]">
              {locale === "ta" ? "இன்று" : "Today"}
            </p>
            <p className="truncate text-[11px] text-[#5e4268]">
              {data.dateLocal} · {cityShort}
            </p>
            <p className="text-base font-extrabold leading-tight text-[#2b1038]">
              {tamilDateText}
            </p>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="hidden h-11 w-px bg-[#e7c272]/80 lg:block"
        />

        {/* Tithi */}
        <div className="flex items-start gap-2.5 lg:pr-4">
          <Sunrise className="mt-0.5 h-5 w-5 shrink-0 text-[#e09822]" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#3f1452]">
              {locale === "ta" ? "திதி" : "Tithi"}
            </p>
            <p className="truncate text-sm font-extrabold text-[#2b1038]">
              {locale === "ta" ? data.tithiTa : data.tithi}
            </p>
            {tithiEnd !== "—" && (
              <p className="text-[11px] text-[#6d4e78]">
                {locale === "ta" ? `${tithiEnd} வரை` : `Until ${tithiEnd}`}
              </p>
            )}
          </div>
        </div>

        <span
          aria-hidden="true"
          className="hidden h-11 w-px bg-[#e7c272]/80 lg:block"
        />

        {/* Nakshatra */}
        <div className="flex items-start gap-2.5 lg:pr-4">
          <Star className="mt-0.5 h-5 w-5 shrink-0 text-[#e09822]" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#3f1452]">
              {locale === "ta" ? "நட்சத்திரம்" : "Nakshatra"}
            </p>
            <p className="truncate text-sm font-extrabold text-[#2b1038]">
              {locale === "ta" ? data.nakshatraTa ?? "—" : data.nakshatra ?? "—"}
            </p>
            {nakEnd !== "—" && (
              <p className="text-[11px] text-[#6d4e78]">
                {locale === "ta" ? `${nakEnd} வரை` : `Until ${nakEnd}`}
              </p>
            )}
          </div>
        </div>

        <span
          aria-hidden="true"
          className="hidden h-11 w-px bg-[#e7c272]/80 lg:block"
        />

        {/* Rahu Kalam */}
        <div className="flex items-start gap-2.5 lg:pr-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#3f1452]" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#3f1452]">
              {locale === "ta" ? "ராகு காலம்" : "Rahu Kalam"}
            </p>
            <p className="whitespace-nowrap text-sm font-extrabold text-[#2b1038]">
              {data.rahuKalam
                ? `${format12h(data.rahuKalam.startLocal)
                    .replace(" PM", "")
                    .replace(" AM", "")} – ${format12h(data.rahuKalam.endLocal)}`
                : "—"}
            </p>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="hidden h-11 w-px bg-[#e7c272]/80 lg:block"
        />

        {/* Full Panchangam Pill Button */}
        {onOpenFull && (
          <div className="col-span-2 lg:col-span-1">
            <button
              type="button"
              onClick={onOpenFull}
              className="btn-plum inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-extrabold sm:text-sm"
            >
              <CalendarDays className="h-4 w-4 text-[#f4be44]" />
              <span>
                {locale === "ta" ? "முழு பஞ்சாங்கம்" : "Full Panchangam"}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#f4be44]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function PanchangamPanel({
  locale,
  place = "Coimbatore, Tamil Nadu",
  lat = 11.0168,
  lon = 76.9558,
  tz = "Asia/Kolkata",
}: {
  locale: AstroLocale;
  place?: string;
  lat?: number;
  lon?: number;
  tz?: string;
}) {
  const { data, loading, error } = useTodayPanchangam({ place, lat, lon, tz });

  if (loading) {
    return (
      <div className="temple-card rounded-3xl p-8 text-center text-sm font-semibold text-[#3f1452]">
        {locale === "ta"
          ? "திருக்கணித பஞ்சாங்கம் கணிக்கப்படுகிறது…"
          : "Computing Thirukanitha Panchangam from real planet positions…"}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border-2 border-[#a82436] bg-[#fff1f2] p-6 text-sm font-semibold text-[#7f1d1d]">
        {error ?? "Unable to compute Panchangam."}
      </div>
    );
  }

  const angamCards = data.angam
    ? [
        {
          titleEn: "Tithi",
          titleTa: "திதி",
          detail: data.angam.tithi,
          icon: Moon,
        },
        {
          titleEn: "Nakshatra",
          titleTa: "நட்சத்திரம்",
          detail: data.angam.nakshatra,
          icon: Sparkles,
        },
        {
          titleEn: "Yoga",
          titleTa: "யோகம்",
          detail: data.angam.yoga,
          icon: Sun,
        },
        {
          titleEn: "Karana",
          titleTa: "கரணம்",
          detail: data.angam.karana,
          icon: Clock,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <RevealSection>
        <section className="cosmic-hero-card rounded-[28px] p-6 text-white sm:p-7">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#f4be44]/20 px-3 py-1 text-xs font-bold text-[#ffe6a0] ring-1 ring-[#f4be44]/50">
                <CalendarDays className="h-3.5 w-3.5" />
                <span>
                  {locale === "ta" ? data.varaTa : data.varaEn} · {data.dateLocal}
                </span>
              </p>
              <h2 className="mt-2.5 text-2xl font-extrabold text-[#ffe49c] sm:text-3xl">
                {data.tamilDate
                  ? locale === "ta"
                    ? `${data.tamilDate.monthTa} ${data.tamilDate.day}`
                    : `${data.tamilDate.monthEn} ${data.tamilDate.day}`
                  : data.dateLocal}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#e8d9f3]">
                <MapPin className="h-3.5 w-3.5 text-[#f4be44]" />
                <span>
                  {place} ({tz})
                </span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl border border-[#f4be44]/45 bg-white/10 px-4 py-3 backdrop-blur">
                <Sunrise className="mx-auto h-4 w-4 text-[#ffe6a0]" />
                <p className="mt-1 text-[11px] text-[#e8d9f3]">
                  {locale === "ta" ? "சூரிய உதயம்" : "Sunrise"}
                </p>
                <p className="text-base font-extrabold text-white">
                  {format12h(data.sunriseLocal)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#f4be44]/45 bg-white/10 px-4 py-3 backdrop-blur">
                <Sunset className="mx-auto h-4 w-4 text-[#ffe6a0]" />
                <p className="mt-1 text-[11px] text-[#e8d9f3]">
                  {locale === "ta" ? "சூரிய அஸ்தமனம்" : "Sunset"}
                </p>
                <p className="text-base font-extrabold text-white">
                  {format12h(data.sunsetLocal)}
                </p>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      <RevealSection delay={0.05}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {angamCards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.titleEn}
                className="temple-card rounded-2xl border-t-4 border-t-[#e7a224] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6a2880]">
                    {locale === "ta" ? c.titleTa : c.titleEn}
                  </p>
                  <Icon className="h-4 w-4 text-[#d6931e]" />
                </div>
                <p className="mt-2 text-lg font-extrabold text-[#2b1038]">
                  {locale === "ta"
                    ? c.detail.atSunrise.nameTa
                    : c.detail.atSunrise.name}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#5a3b68]">
                  {c.detail.endLocal
                    ? locale === "ta"
                      ? `${format12h(c.detail.endLocal)} வரை`
                      : `Until ${format12h(c.detail.endLocal)}`
                    : locale === "ta"
                      ? "அடுத்த உதயம் வரை"
                      : "Continues past next sunrise"}
                </p>
                {c.detail.next && (
                  <p className="mt-2 rounded-lg bg-[#f6effa] px-2.5 py-1.5 text-[11px] text-[#3f1452]">
                    {locale === "ta" ? "அடுத்தது: " : "Next: "}
                    <strong>
                      {locale === "ta"
                        ? c.detail.next.nameTa
                        : c.detail.next.name}
                    </strong>
                  </p>
                )}
                {c.detail.hasSkipped && (
                  <span className="mt-2 inline-block rounded-full bg-[#fff3cd] px-2 py-0.5 text-[10px] font-bold text-[#7a4b00]">
                    {locale === "ta"
                      ? "இன்று இரண்டு மாற்றங்கள்"
                      : "2 transitions today (Kshaya)"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </RevealSection>

      <RevealSection delay={0.08}>
        <section className="temple-card rounded-2xl p-5 sm:p-6">
          <h3 className="text-base font-extrabold text-[#2b1038]">
            {locale === "ta"
              ? "ராகு காலம், எமகண்டம், குளிகை & முகூர்த்த நேரங்கள்"
              : "Rahu Kalam, Yamagandam, Gulikai & Daily Muhurtas"}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.windows.map((w) => {
              const good = w.kind === "shubha";
              return (
                <div
                  key={w.id}
                  className={`rounded-xl border p-3.5 text-xs ${
                    good
                      ? "border-[#bfe0c8] bg-[#f3fbf5]"
                      : "border-[#e6c2d4] bg-[#fdf4f8]"
                  }`}
                >
                  <p
                    className={`font-bold ${
                      good ? "text-[#175e2f]" : "text-[#6b1d45]"
                    }`}
                  >
                    {locale === "ta" ? w.labelTa : w.label}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-[#2b1038]">
                    {format12h(w.startLocal)} – {format12h(w.endLocal)}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5c4268]">
                    {locale === "ta" ? w.descriptionTa : w.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </RevealSection>

      {data.settings && (
        <RevealSection delay={0.1}>
          <section className="temple-card rounded-2xl p-4 text-xs text-[#4a2b57]">
            <p className="flex items-center gap-1.5 font-bold text-[#2b1038]">
              <Info className="h-4 w-4 text-[#d6931e]" />
              <span>
                {locale === "ta"
                  ? "பஞ்சாங்கக் கணிப்பு அமைப்புகள்"
                  : "Calculation Settings"}
              </span>
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <strong>{locale === "ta" ? "முறை:" : "Tradition:"}</strong>{" "}
                {data.settings.tradition}
              </div>
              <div>
                <strong>{locale === "ta" ? "அயனாம்சம்:" : "Ayanamsa:"}</strong>{" "}
                {data.settings.ayanamsaLabel}
              </div>
              <div>
                <strong>{locale === "ta" ? "சூரிய உதயம்:" : "Sunrise:"}</strong>{" "}
                {data.settings.sunriseDefinition}
              </div>
              <div>
                <strong>{locale === "ta" ? "நேர மண்டலம்:" : "Timezone:"}</strong>{" "}
                {data.settings.timezone}
              </div>
            </div>
          </section>
        </RevealSection>
      )}
    </div>
  );
}
