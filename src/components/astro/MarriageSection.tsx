"use client";

import React from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  HeartHandshake,
  ShieldAlert,
  Sparkles,
  Star,
} from "lucide-react";
import { RASHI_ASSETS } from "@/lib/astro/deityAssets";
import { formatGraha, formatRashi } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import { evaluateMarriageIndicators } from "@/lib/astro/marriageRules";
import type { ChartPayload } from "@/lib/astro/types";
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

interface MarriageSectionProps {
  chart: ChartPayload;
  locale: AstroLocale;
}

export function MarriageSection({ chart, locale }: MarriageSectionProps) {
  const m = evaluateMarriageIndicators(chart);

  return (
    <div className="space-y-6">
      <RevealSection>
        <section className="overflow-hidden rounded-2xl border-2 border-yellow-400 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 p-6 text-white shadow-xl">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300 bg-yellow-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-yellow-300">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>
                  {locale === "ta"
                    ? "திருமண வயது கணிப்பு & களத்திர ஸ்தானம் (7-ம் வீடு)"
                    : "MARRIAGE AGE PREDICTION & 7TH HOUSE ANALYSIS"}
                </span>
              </div>

              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                {locale === "ta" ? m.likelyAgeRangeTa : m.likelyAgeRangeEn}
              </h2>

              <p className="text-sm font-semibold text-yellow-300">
                {locale === "ta"
                  ? m.timingCategoryLabelTa
                  : m.timingCategoryLabelEn}
              </p>

              <p className="max-w-3xl text-xs leading-relaxed text-blue-100 sm:text-sm">
                {locale === "ta" ? m.summaryTa : m.summaryEn}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-3 sm:min-w-[280px]">
              <div className="rounded-2xl border border-yellow-300/60 bg-white/10 p-4 text-center backdrop-blur">
                <p className="text-[10px] font-bold uppercase tracking-wider text-yellow-300">
                  {locale === "ta" ? "தற்போதைய வயது" : "Current Age"}
                </p>
                <p className="mt-1 text-lg font-extrabold text-white">
                  {locale === "ta" ? m.currentAgeTextTa : m.currentAgeTextEn}
                </p>
              </div>
              <div className="rounded-2xl border border-yellow-300/60 bg-yellow-400 p-4 text-center text-blue-950">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-900">
                  {locale === "ta" ? "காரகர்" : "Primary Karaka"}
                </p>
                <p className="mt-1 text-base font-extrabold">
                  {formatGraha(m.karakaPlanet, locale).split("(")[0].trim()}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-xl border border-blue-400/40 bg-white p-3.5 text-slate-800 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                {locale === "ta" ? "7-ம் வீடு (D1 ராசி)" : "7th House Sign (D1)"}
              </p>
              <p className="mt-1 text-base font-bold text-blue-950">
                {formatRashi(m.seventhHouseRashi, locale)}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                {locale === "ta" ? "7-ம் வீட்டில் உள்ளவை:" : "Planets in 7th:"}{" "}
                {m.planetsInSeventh.length > 0
                  ? m.planetsInSeventh
                      .map((g) => formatGraha(g, locale))
                      .join(", ")
                  : locale === "ta"
                    ? "இல்லை"
                    : "None"}
              </p>
            </div>

            <div className="rounded-xl border border-blue-400/40 bg-white p-3.5 text-slate-800 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                {locale === "ta" ? "7-ம் வீட்டு அதிபதி" : "7th Lord Placement"}
              </p>
              <p className="mt-1 text-base font-bold text-blue-950">
                {formatGraha(m.seventhLord, locale)}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                {m.seventhLordPlacement
                  ? `${formatRashi(m.seventhLordPlacement.rashi, locale)} · H${m.seventhLordPlacement.house}`
                  : "—"}
                {m.seventhLordPlacement?.isRetrograde
                  ? locale === "ta"
                    ? " (வக்ரம்)"
                    : " (R)"
                  : ""}
              </p>
            </div>

            <div className="rounded-xl border border-blue-400/40 bg-white p-3.5 text-slate-800 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                {locale === "ta"
                  ? "நவாம்சம் (D9) 7-ம் வீடு"
                  : "Navamsha (D9) 7th House"}
              </p>
              <p className="mt-1 text-base font-bold text-blue-950">
                {formatRashi(m.d9SeventhRashi, locale)}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                {locale === "ta" ? "D9 லக்னம்:" : "D9 Lagna:"}{" "}
                {formatRashi(m.d9Lagna, locale)}
              </p>
            </div>

            <div className="rounded-xl border border-blue-400/40 bg-white p-3.5 text-slate-800 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                {locale === "ta" ? "செவ்வாய் தோஷ ஆய்வு" : "Manglik / Kuja Check"}
              </p>
              <p className="mt-1 text-base font-bold text-blue-950">
                {m.manglikFromLagna || m.manglikFromMoon
                  ? locale === "ta"
                    ? "செவ்வாய் அமைப்பு உள்ளது"
                    : "Kuja Placement Present"
                  : locale === "ta"
                    ? "செவ்வாய் தோஷம் இல்லை"
                    : "No Kuja Dosha"}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                {locale === "ta"
                  ? `லக்னம்: ${m.manglikFromLagna ? "ஆம்" : "இல்லை"} · ராசி: ${m.manglikFromMoon ? "ஆம்" : "இல்லை"}`
                  : `Lagna: ${m.manglikFromLagna ? "Yes" : "No"} · Moon: ${m.manglikFromMoon ? "Yes" : "No"}`}
              </p>
            </div>
          </div>
        </section>
      </RevealSection>

      {m.factors.length > 0 && (
        <RevealSection delay={0.05}>
          <section className="temple-card rounded-2xl p-5">
            <div className="mb-4 flex items-center gap-2 text-blue-950">
              <Clock className="h-5 w-5 text-blue-700" />
              <h3 className="text-base font-bold">
                {locale === "ta"
                  ? "இந்த திருமண வயது எவ்வாறு கணிக்கப்பட்டது? (காரணங்கள்)"
                  : "Why This Marriage Age Window? (Chart-Verified Factors)"}
              </h3>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-800">
                  <CheckCircle2 className="h-4 w-4 text-blue-700" />
                  <span>
                    {locale === "ta"
                      ? "துரிதப்படுத்தும் / சுப காரணிகள்"
                      : "Timely / Supportive Factors"}
                  </span>
                </p>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-800">
                  {m.factors.filter((f) => f.kind === "accelerator").length >
                  0 ? (
                    m.factors
                      .filter((f) => f.kind === "accelerator")
                      .map((f) => (
                        <li key={f.textEn} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
                          <span>{locale === "ta" ? f.textTa : f.textEn}</span>
                        </li>
                      ))
                  ) : (
                    <li className="text-slate-600">
                      {locale === "ta"
                        ? "திருமண காரகர் மற்றும் தசா-புக்தி இணைந்து உரிய காலத்தை நிர்ணயிக்கின்றன."
                        : "Timing relies mainly on Dasha–Bhukti activation and Double Transit."}
                    </li>
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-yellow-400 bg-yellow-50/80 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-950">
                  <ShieldAlert className="h-4 w-4 text-yellow-600" />
                  <span>
                    {locale === "ta"
                      ? "நிதானம் / தாமதக் காரணிகள்"
                      : "Maturity / Patience Factors"}
                  </span>
                </p>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-800">
                  {m.factors.filter((f) => f.kind === "delay").length > 0 ? (
                    m.factors
                      .filter((f) => f.kind === "delay")
                      .map((f) => (
                        <li key={f.textEn} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-600" />
                          <span>{locale === "ta" ? f.textTa : f.textEn}</span>
                        </li>
                      ))
                  ) : (
                    <li className="text-slate-600">
                      {locale === "ta"
                        ? "7-ம் வீட்டில் பெரிய தாமதக் காரணிகள் இல்லை."
                        : "No heavy Saturn/node delay flags detected on the 7th house."}
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </section>
        </RevealSection>
      )}

      <RevealSection delay={0.06}>
        <section className="temple-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200 bg-blue-900 px-5 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-yellow-300" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-yellow-300">
                {locale === "ta"
                  ? "வயது வாரியான திருமண யோக காலங்கள் (தசா-புக்தி + குரு-சனி பெயர்ச்சி)"
                  : "Marriage Timing by Age (Dasha–Bhukti + Real Guru–Shani Double Transit)"}
              </h3>
            </div>
          </div>

          <div className="p-5">
            <ul className="mb-4 space-y-1.5 text-xs text-slate-700">
              {(locale === "ta" ? m.timingSignalsTa : m.timingSignalsEn).map(
                (sig) => (
                  <li key={sig} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
                    <span>{sig}</span>
                  </li>
                )
              )}
            </ul>

            {m.timingWindows.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-blue-200">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-blue-50 text-[11px] uppercase tracking-wider text-blue-900">
                      <th className="px-4 py-3">
                        {locale === "ta" ? "வயது வரம்பு" : "Age Window"}
                      </th>
                      <th className="px-3 py-3">
                        {locale === "ta" ? "தசை – புக்தி" : "Dasha – Antardasha"}
                      </th>
                      <th className="px-3 py-3">
                        {locale === "ta" ? "ஆண்டு / தேதி" : "Calendar Period"}
                      </th>
                      <th className="px-3 py-3">
                        {locale === "ta" ? "நிலை" : "Priority"}
                      </th>
                      <th className="px-4 py-3">
                        {locale === "ta"
                          ? "ஜோதிடக் காரணம்"
                          : "Astronomical Basis"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-100 bg-white">
                    {m.timingWindows.map((win) => (
                      <tr
                        key={`${win.labelEn}-${win.startIso}`}
                        className={
                          win.tier === "prime"
                            ? "bg-yellow-50/90"
                            : win.status === "current"
                              ? "bg-blue-50/80"
                              : "hover:bg-blue-50/40"
                        }
                      >
                        <td className="px-4 py-3 font-bold text-blue-950">
                          {locale === "ta"
                            ? `${win.startAge} – ${win.endAge} வயது`
                            : `Age ${win.startAge} – ${win.endAge}`}
                          <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                            {win.status === "current"
                              ? locale === "ta"
                                ? "நடப்பு"
                                : "Current"
                              : win.status === "past"
                                ? locale === "ta"
                                  ? "கடந்தது"
                                  : "Past"
                                : locale === "ta"
                                  ? "வரவிருக்கும்"
                                  : "Upcoming"}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-semibold text-blue-900">
                          {locale === "ta" ? win.labelTa : win.labelEn}
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] text-slate-700">
                          {win.startIso} → {win.endIso}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              win.tier === "prime"
                                ? "bg-yellow-400 text-blue-950"
                                : win.tier === "favourable"
                                  ? "bg-blue-700 text-white"
                                  : "bg-blue-100 text-blue-900"
                            }`}
                          >
                            {win.tier === "prime"
                              ? locale === "ta"
                                ? "★ முதன்மை"
                                : "★ Prime"
                              : win.tier === "favourable"
                                ? locale === "ta"
                                  ? "சிறந்த"
                                  : "Favourable"
                                : locale === "ta"
                                  ? "துணை"
                                  : "Supportive"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <span>
                            {locale === "ta" ? win.reasonTa : win.reasonEn}
                          </span>
                          {win.hasDoubleTransit && (
                            <span className="mt-1 block text-[11px] font-semibold text-blue-800">
                              ✓{" "}
                              {locale === "ta"
                                ? win.doubleTransitNoteTa
                                : win.doubleTransitNoteEn}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {m.doubleTransits.length > 0 && (
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
                  {locale === "ta"
                    ? "குரு–சனி இரட்டைப் பெயர்ச்சி (வயது 18–45)"
                    : "Computed JPL Guru–Shani Double Transit Ages (18–45 yrs)"}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.doubleTransits.slice(0, 8).map((dt) => (
                    <span
                      key={`${dt.startIso}-${dt.jupiterRashi}`}
                      className="rounded-lg border border-yellow-400 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-950 shadow-sm"
                    >
                      {locale === "ta"
                        ? `வயது ${dt.startAge}–${dt.endAge} (${dt.startYear})`
                        : `Age ${dt.startAge}–${dt.endAge} (${dt.startYear})`}{" "}
                      · ♃ {formatRashi(dt.jupiterRashi, locale).split("(")[0].trim()} · ♄{" "}
                      {formatRashi(dt.saturnRashi, locale).split("(")[0].trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-4 flex items-center gap-2 text-xs text-slate-600">
              <ShieldAlert className="h-4 w-4 shrink-0 text-blue-700" />
              <span>
                {locale === "ta"
                  ? "பாரம்பரிய ஜோதிடக் கணிப்புகளின்படி வழங்கப்படும் வழிகாட்டுதல்; உறுதியான திருமண தேதி அல்லது பாலின உறுதிமொழி அல்ல. இரு ஜாதகப் பொருத்தமும் அவசியம்."
                  : "Traditional astrological compatibility and timing indications only — not a guaranteed wedding date or spouse-gender claim. Full dual-chart matching is recommended."}
              </span>
            </p>
          </div>
        </section>
      </RevealSection>

      <RevealSection delay={0.07}>
        <section className="temple-card rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2 text-blue-950">
            <Star className="h-5 w-5 text-yellow-500" />
            <div>
              <h3 className="text-base font-bold">
                {locale === "ta"
                  ? `திருமணப் பொருத்தக் குறிப்புகள் (${m.poruthamSelf.nameTa})`
                  : `Birth Star Porutham Profile (${m.poruthamSelf.name})`}
              </h3>
              <p className="text-xs text-slate-600">
                {locale === "ta"
                  ? "ரஜ்ஜு, கணம், நாடி மற்றும் யோனி அடிப்படையில் பொருந்தக்கூடிய நட்சத்திரங்கள்."
                  : "Used in Tamil Thirumana Porutham matching to shortlist harmonious birth stars."}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <span className="text-[10px] font-bold uppercase text-blue-700">
                {locale === "ta" ? "ரஜ்ஜு (Rajju)" : "Rajju Group"}
              </span>
              <p className="mt-1 text-sm font-bold text-blue-950">
                {locale === "ta" ? m.poruthamSelf.rajjuTa : m.poruthamSelf.rajjuEn}
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <span className="text-[10px] font-bold uppercase text-blue-700">
                {locale === "ta" ? "கணம் (Gana)" : "Gana (Temperament)"}
              </span>
              <p className="mt-1 text-sm font-bold text-blue-950">
                {locale === "ta" ? m.poruthamSelf.ganaTa : m.poruthamSelf.ganaEn}
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <span className="text-[10px] font-bold uppercase text-blue-700">
                {locale === "ta" ? "நாடி (Nadi)" : "Nadi Constitution"}
              </span>
              <p className="mt-1 text-sm font-bold text-blue-950">
                {locale === "ta" ? m.poruthamSelf.nadiTa : m.poruthamSelf.nadiEn}
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <span className="text-[10px] font-bold uppercase text-blue-700">
                {locale === "ta" ? "யோனி (Yoni)" : "Yoni Symbol"}
              </span>
              <p className="mt-1 text-sm font-bold text-blue-950">
                {locale === "ta" ? m.poruthamSelf.yoniTa : m.poruthamSelf.yoniEn}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-yellow-300 bg-yellow-50/70 p-4">
            <p className="text-xs font-bold text-blue-950">
              {locale === "ta"
                ? "பொருந்தக்கூடிய நட்சத்திரப் பரிந்துரை (வேறு ரஜ்ஜு, வேறு நாடி, இணக்கமான கணம்):"
                : "Top Compatible Match Stars (Different Rajju, Different Nadi, Harmonious Gana):"}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {m.recommendedMatchStars.map((st) => (
                <span
                  key={st.name}
                  className="rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-900 shadow-sm"
                >
                  {locale === "ta" ? st.nameTa : st.name}
                </span>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      <RevealSection delay={0.08}>
        <section className="temple-card rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2 text-blue-950">
            <Sparkles className="h-5 w-5 text-yellow-500" />
            <div>
              <h3 className="text-base font-bold">
                {locale === "ta"
                  ? "பொருத்தமான வாழ்க்கைத்துணை ராசிகள் & குணநலன்கள்"
                  : "Candidate Partner Rashis & Traits (How Derived)"}
              </h3>
              <p className="text-xs text-slate-600">
                {locale === "ta"
                  ? "7-ம் வீடு, 7-ம் அதிபதி, நவாம்சம் (D9) 7-ம் வீடு மற்றும் சந்திரனுக்கு 7-ம் இடம் ஆகியவற்றின் அடிப்படையில்."
                  : "Derived from your D1 7th house, 7th lord placement, Navamsha (D9) 7th house, and 7th from Moon."}
              </p>
            </div>
          </div>

          <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {m.candidatePartnerRashis.map((cand) => (
              <StaggerItem key={cand.rashi}>
                <div className="h-full overflow-hidden rounded-xl border-2 border-blue-200 bg-white shadow-sm transition hover:border-yellow-400">
                  <div className="bg-blue-950 p-1">
                    <img
                      src={RASHI_ASSETS[cand.rashi]}
                      alt={formatRashi(cand.rashi, locale)}
                      className="aspect-square w-full rounded-lg object-contain"
                    />
                  </div>
                  <div className="p-3.5 text-xs">
                    <h4 className="text-sm font-bold text-blue-950">
                      {formatRashi(cand.rashi, locale)}
                    </h4>
                    <p className="mt-1 font-semibold text-blue-700">
                      {locale === "ta" ? cand.reasonTa : cand.reasonEn}
                    </p>
                    <p className="mt-1.5 leading-relaxed text-slate-700">
                      {locale === "ta" ? cand.traitsTa : cand.traitsEn}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </RevealSection>
    </div>
  );
}
