"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays, Clock, Info, MapPin, Moon, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";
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
      <div className="panchangam-strip animate-pulse rounded-2xl px-4 py-3.5 text-xs font-medium text-[#5e131e]">
        {locale === "ta"
          ? "இன்றைய பஞ்சாங்கம் கணிக்கப்படுகிறது…"
          : "Calculating today's Panchangam…"}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-[#d6b26a] bg-[#fff8e8] px-4 py-3 text-xs text-[#5e131e]">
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
    <div className="panchangam-strip rounded-2xl px-4 py-3.5 sm:px-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:items-center">
        <div>
          <p className="text-[11px] font-medium text-[#7b5720]">
            {locale === "ta" ? "இன்று" : "Today"} · {data.dateLocal} · {cityShort}
          </p>
          <p className="mt-0.5 text-base font-extrabold text-[#460b14]">
            {tamilDateText}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium text-[#7b5720]">
            {locale === "ta" ? "திதி" : "Tithi"}
          </p>
          <p className="mt-0.5 text-sm font-bold text-[#2a1215]">
            {locale === "ta" ? data.tithiTa : data.tithi}
          </p>
          {tithiEnd !== "—" && (
            <p className="text-[11px] text-[#7b5720]">
              {locale === "ta" ? `${tithiEnd} வரை` : `Until ${tithiEnd}`}
            </p>
          )}
        </div>

        <div>
          <p className="text-[11px] font-medium text-[#7b5720]">
            {locale === "ta" ? "நட்சத்திரம்" : "Nakshatra"}
          </p>
          <p className="mt-0.5 text-sm font-bold text-[#2a1215]">
            {locale === "ta"
              ? data.nakshatraTa ?? "—"
              : data.nakshatra ?? "—"}
          </p>
          {nakEnd !== "—" && (
            <p className="text-[11px] text-[#7b5720]">
              {locale === "ta" ? `${nakEnd} வரை` : `Until ${nakEnd}`}
            </p>
          )}
        </div>

        <div className="flex items-start justify-between gap-2 sm:items-center">
          <div>
            <p className="text-[11px] font-medium text-[#7b5720]">
              {locale === "ta" ? "ராகு காலம்" : "Rahu Kalam"}
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#460b14]">
              {data.rahuKalam
                ? `${format12h(data.rahuKalam.startLocal).replace(" PM", "").replace(" AM", "")} – ${format12h(data.rahuKalam.endLocal)}`
                : "—"}
            </p>
          </div>
          {onOpenFull && (
            <button
              type="button"
              onClick={onOpenFull}
              className="hidden rounded-lg border border-[#c98a1f] bg-white px-2.5 py-1 text-[11px] font-bold text-[#5e131e] transition hover:bg-[#5e131e] hover:text-white lg:inline-flex"
            >
              {locale === "ta" ? "முழு விபரம்" : "Full View"}
            </button>
          )}
        </div>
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
      <div className="temple-card rounded-2xl p-8 text-center text-sm font-semibold text-[#5e131e]">
        {locale === "ta"
          ? "திருக்கணித பஞ்சாங்கம் கணிக்கப்படுகிறது…"
          : "Computing Thirukanitha Panchangam from real planet positions…"}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border-2 border-[#a82436] bg-[#fff1f2] p-6 text-sm font-semibold text-[#5e131e]">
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
        <section className="temple-hero-header rounded-3xl p-6 text-white sm:p-7">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#e0a332]/20 px-3 py-1 text-xs font-bold text-[#fde6a6] ring-1 ring-[#e0a332]/50">
                <CalendarDays className="h-3.5 w-3.5" />
                <span>
                  {locale === "ta" ? data.varaTa : data.varaEn} · {data.dateLocal}
                </span>
              </p>
              <h2 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
                {data.tamilDate
                  ? locale === "ta"
                    ? `${data.tamilDate.monthTa} ${data.tamilDate.day}`
                    : `${data.tamilDate.monthEn} ${data.tamilDate.day}`
                  : data.dateLocal}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#f5e3be]">
                <MapPin className="h-3.5 w-3.5 text-[#f4cf77]" />
                <span>
                  {place} ({tz})
                </span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl border border-[#e0a332]/50 bg-white/10 px-4 py-3 backdrop-blur">
                <Sunrise className="mx-auto h-4 w-4 text-[#fde6a6]" />
                <p className="mt-1 text-[11px] text-[#f5e3be]">
                  {locale === "ta" ? "சூரிய உதயம்" : "Sunrise"}
                </p>
                <p className="text-base font-extrabold text-white">
                  {format12h(data.sunriseLocal)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e0a332]/50 bg-white/10 px-4 py-3 backdrop-blur">
                <Sunset className="mx-auto h-4 w-4 text-[#fde6a6]" />
                <p className="mt-1 text-[11px] text-[#f5e3be]">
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

      {/* Four Sunrise-Anchored Angams with End Times & Next */}
      <RevealSection delay={0.05}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {angamCards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.titleEn}
                className="temple-card rounded-2xl border-t-4 border-t-[#c98a1f] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8c5f15]">
                    {locale === "ta" ? c.titleTa : c.titleEn}
                  </p>
                  <Icon className="h-4 w-4 text-[#c98a1f]" />
                </div>
                <p className="mt-2 text-lg font-extrabold text-[#460b14]">
                  {locale === "ta"
                    ? c.detail.atSunrise.nameTa
                    : c.detail.atSunrise.name}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#6b4d2e]">
                  {c.detail.endLocal
                    ? locale === "ta"
                      ? `${format12h(c.detail.endLocal)} வரை`
                      : `Until ${format12h(c.detail.endLocal)}`
                    : locale === "ta"
                      ? "அடுத்த உதயம் வரை (முழு நாள்)"
                      : "Continues past next sunrise"}
                </p>
                {c.detail.next && (
                  <p className="mt-2 rounded-lg bg-[#fdf6eb] px-2.5 py-1.5 text-[11px] text-[#4a262a]">
                    {locale === "ta" ? "அடுத்தது: " : "Next: "}
                    <strong className="text-[#460b14]">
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

      {/* Muhurta / Rahu / Yamagandam / Gulikai */}
      <RevealSection delay={0.08}>
        <section className="temple-card rounded-2xl p-5 sm:p-6">
          <h3 className="text-base font-extrabold text-[#460b14]">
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
                      : "border-[#f0c2c8] bg-[#fff5f6]"
                  }`}
                >
                  <p
                    className={`font-bold ${
                      good ? "text-[#175e2f]" : "text-[#7a1624]"
                    }`}
                  >
                    {locale === "ta" ? w.labelTa : w.label}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-[#2a1215]">
                    {format12h(w.startLocal)} – {format12h(w.endLocal)}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5c4347]">
                    {locale === "ta" ? w.descriptionTa : w.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </RevealSection>

      {/* Settings Transparency Card */}
      {data.settings && (
        <RevealSection delay={0.1}>
          <section className="rounded-2xl border border-[#e5d2b3] bg-[#fffaf0] p-4 text-xs text-[#5d3f32]">
            <p className="flex items-center gap-1.5 font-bold text-[#460b14]">
              <Info className="h-4 w-4 text-[#c98a1f]" />
              <span>
                {locale === "ta" ? "பஞ்சாங்கக் கணிப்பு அமைப்புகள்" : "Calculation Settings"}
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
