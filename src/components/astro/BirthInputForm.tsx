"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import type { GeoPlaceOption } from "@/app/api/geocode/route";
import { getLocalDateInTimezone } from "@/lib/astro/dateUtils";
import { formatNakshatra, formatRashi, type RashiKey } from "@/lib/astro/i18n";
import type { AstroLocale } from "@/lib/astro/locale";
import {
  format12HourTime,
  shiftBirthDateTime,
  to24HourString,
  type Meridiem,
} from "@/lib/astro/timeFormat";
import type { ChartPayload, GenderOption } from "@/lib/astro/types";

export interface BirthLocationInput {
  country: string;
  place: string;
  timezone: string;
  lat: number;
  lon: number;
}

export interface StoredBirthProfile {
  id: string;
  name: string;
  gender: GenderOption;
  date: string;
  time: string;
  country: string;
  place: string;
  precision: "exact" | "approximate" | "unknown";
  location: BirthLocationInput;
  chartHash: string;
  chart: ChartPayload;
}

export interface ChartLoadedEvent {
  chart: ChartPayload;
  chartHash: string;
  cached: boolean;
  location: BirthLocationInput;
  readingDateLocal: string;
  profileId: string;
}

interface RectifyVariant {
  offsetMinutes: number;
  date: string;
  time24: string;
  time12: string;
  chartHash: string;
  rashi: RashiKey;
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  lagna: RashiKey;
  lagnaDegree: number;
  d9Lagna: RashiKey;
  chart: ChartPayload;
}

interface BirthInputFormProps {
  locale: AstroLocale;
  activeProfileId: string | null;
  onChartLoaded: (payload: ChartLoadedEvent) => void;
  onActiveProfileRemoved: () => void;
  onError?: (message: string) => void;
}

const STORAGE_KEY = "tamil_astro_saved_profiles_v5";
const LEGACY_KEYS = [
  "tamil_astro_saved_profiles_v4",
  "tamil_astro_saved_profiles_v3",
  "tamil_astro_saved_profiles_v2",
];

type FormField = "name" | "gender" | "date" | "time" | "place" | "country";

const GENDER_LABELS: Record<GenderOption, { en: string; ta: string }> = {
  male: { en: "Male", ta: "ஆண்" },
  female: { en: "Female", ta: "பெண்" },
  other: { en: "Other", ta: "மற்றவை" },
};

const PRECISION_LABELS: Record<
  "exact" | "approximate" | "unknown",
  { en: string; ta: string }
> = {
  exact: { en: "Exact", ta: "துல்லியம்" },
  approximate: { en: "Approx (±15–30m)", ta: "தோராயம் (±15–30நி)" },
  unknown: { en: "Unknown (±30m+)", ta: "தெரியாது" },
};

const HOURS_12 = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0")
);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, "0")
);

export function BirthInputForm({
  locale,
  activeProfileId,
  onChartLoaded,
  onActiveProfileRemoved,
  onError,
}: BirthInputFormProps) {
  const [profiles, setProfiles] = useState<StoredBirthProfile[]>([]);
  const [name, setName] = useState("");
  const [gender, setGender] = useState<GenderOption | "">("");
  const [date, setDate] = useState("");

  const [hour12, setHour12] = useState("");
  const [minute, setMinute] = useState("");
  const [period, setPeriod] = useState<Meridiem | "">("");

  const [place, setPlace] = useState("");
  const [country, setCountry] = useState("");
  const [selectedGeo, setSelectedGeo] = useState<GeoPlaceOption | null>(null);
  const [precision, setPrecision] = useState<
    "exact" | "approximate" | "unknown"
  >("exact");

  const [suggestions, setSuggestions] = useState<GeoPlaceOption[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loadingGeo, setLoadingGeo] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FormField, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showRectifier, setShowRectifier] = useState(false);
  const [rectifyLoading, setRectifyLoading] = useState(false);
  const [rectifyVariants, setRectifyVariants] = useState<RectifyVariant[]>([]);
  const [adjustingDelta, setAdjustingDelta] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    async function hydrateProfiles() {
      try {
        let raw = window.localStorage.getItem(STORAGE_KEY);
        let migrated = false;
        if (!raw) {
          for (const k of LEGACY_KEYS) {
            const candidate = window.localStorage.getItem(k);
            if (candidate) {
              raw = candidate;
              migrated = true;
              break;
            }
          }
        }
        if (!raw) return;
        const parsed = JSON.parse(raw) as StoredBirthProfile[];
        if (!Array.isArray(parsed) || parsed.length === 0) return;

        setProfiles(parsed);
        const first = parsed[0];

        // If migrated or missing new Double Transit / Birth Panchangam fields, refresh silently via API
        if (
          migrated ||
          !first.chart?.marriageDoubleTransits ||
          !first.chart?.core?.birthPanchang
        ) {
          const refreshed = await refreshProfileChart(first);
          if (refreshed) {
            const updatedList = parsed.map((p) =>
              p.id === first.id ? refreshed : p
            );
            persistProfiles(updatedList);
            onChartLoaded({
              chart: refreshed.chart,
              chartHash: refreshed.chartHash,
              cached: false,
              location: refreshed.location,
              readingDateLocal: getLocalDateInTimezone(
                refreshed.location.timezone
              ),
              profileId: refreshed.id,
            });
            return;
          }
        }

        onChartLoaded({
          chart: first.chart,
          chartHash: first.chartHash,
          cached: true,
          location: first.location,
          readingDateLocal: getLocalDateInTimezone(first.location.timezone),
          profileId: first.id,
        });
      } catch {
        // Ignore corrupt storage
      }
    }
    void hydrateProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refreshProfileChart(
    profile: StoredBirthProfile
  ): Promise<StoredBirthProfile | null> {
    try {
      const readingDateLocal = getLocalDateInTimezone(profile.location.timezone);
      const res = await fetch("/api/chart/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          gender: profile.gender || "male",
          date: profile.date,
          time: profile.time,
          country: profile.country,
          place: profile.place,
          precision: profile.precision || "exact",
          locale,
          targetDateLocal: readingDateLocal,
          coordinates: {
            latitude: profile.location.lat,
            longitude: profile.location.lon,
            timezone: profile.location.timezone,
          },
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return {
        ...profile,
        chartHash: data.chartHash,
        chart: data.chart as ChartPayload,
      };
    } catch {
      return null;
    }
  }

  useEffect(() => {
    if (selectedGeo && place === selectedGeo.place) {
      setSuggestions([]);
      return;
    }

    if (place.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoadingGeo(true);
      try {
        const res = await fetch(
          `/api/geocode?q=${encodeURIComponent(place.trim())}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        const items = (data.results ?? []) as GeoPlaceOption[];
        setSuggestions(items);
        setShowDropdown(items.length > 0);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSuggestions([]);
        }
      } finally {
        setLoadingGeo(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [place, selectedGeo]);

  useEffect(() => {
    setRectifyVariants([]);
  }, [activeProfileId]);

  function handleSelectGeo(option: GeoPlaceOption) {
    setSelectedGeo(option);
    setPlace(option.place);
    if (option.country) {
      setCountry(option.country);
    }
    setSuggestions([]);
    setShowDropdown(false);
    setFieldErrors((prev) => ({
      ...prev,
      place: undefined,
      country: undefined,
    }));
  }

  function persistProfiles(next: StoredBirthProfile[]) {
    setProfiles(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }

  function validateAllFields(): boolean {
    const errors: Partial<Record<FormField, string>> = {};
    if (!name.trim()) {
      errors.name = locale === "ta" ? "பெயர் அவசியம்" : "Name is required";
    }
    if (!gender) {
      errors.gender =
        locale === "ta" ? "பாலினம் தேர்வு செய்க" : "Select gender";
    }
    if (!date) {
      errors.date =
        locale === "ta" ? "பிறந்த தேதி அவசியம்" : "Birth date is required";
    }
    if (!hour12 || !minute || !period) {
      errors.time =
        locale === "ta"
          ? "மணி, நிமிடம் & AM/PM தேர்வு செய்க"
          : "Select Hour, Min & AM/PM";
    }
    if (!place.trim()) {
      errors.place =
        locale === "ta" ? "பிறந்த ஊர் அவசியம்" : "Birth place is required";
    }
    if (!country.trim()) {
      errors.country =
        locale === "ta" ? "நாடு அவசியம்" : "Country is required";
    }

    setFieldErrors(errors);
    const missingKeys = Object.keys(errors) as FormField[];
    if (missingKeys.length > 0) {
      const labelMap: Record<FormField, { en: string; ta: string }> = {
        name: { en: "Name", ta: "பெயர்" },
        gender: { en: "Gender", ta: "பாலினம்" },
        date: { en: "Date of Birth", ta: "பிறந்த தேதி" },
        time: { en: "Birth Time (AM/PM)", ta: "பிறந்த நேரம் (AM/PM)" },
        place: { en: "Place / City", ta: "பிறந்த ஊர்" },
        country: { en: "Country", ta: "நாடு" },
      };
      const missingNames = missingKeys
        .map((k) => labelMap[k][locale])
        .join(", ");
      setError(
        locale === "ta"
          ? `தயவுசெய்து விடுபட்ட விவரங்களைப் பூர்த்தி செய்யவும்: ${missingNames}`
          : `Please fill in all required details before computing: ${missingNames}`
      );
      return false;
    }

    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!validateAllFields()) {
      return;
    }

    const validGender = gender as GenderOption;
    const time24 = to24HourString(hour12, minute, period as Meridiem);
    setSubmitting(true);

    try {
      let location: BirthLocationInput;

      if (
        selectedGeo &&
        selectedGeo.place.toLowerCase() === place.trim().toLowerCase() &&
        selectedGeo.country.toLowerCase() === country.trim().toLowerCase()
      ) {
        location = {
          country: selectedGeo.country,
          place: selectedGeo.place,
          timezone: selectedGeo.timezone,
          lat: selectedGeo.latitude,
          lon: selectedGeo.longitude,
        };
      } else {
        const geoRes = await fetch("/api/geocode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            country: country.trim(),
            place: place.trim(),
          }),
        });
        const geoData = await geoRes.json();
        if (!geoRes.ok) {
          const msg =
            geoData?.error ??
            (locale === "ta"
              ? "நாடு மற்றும் ஊரின் அட்சரேகை/தீர்க்கரேகையைக் கண்டறிய முடியவில்லை. பட்டியலிலிருந்து தேர்ந்தெடுக்கவும்."
              : "Could not resolve coordinates for this place. Please pick a match from the dropdown.");
          setError(msg);
          onError?.(msg);
          return;
        }

        location = {
          country: String(geoData.country || country.trim()),
          place: String(geoData.place || place.trim()),
          timezone: String(geoData.timezone || "UTC"),
          lat: Number(geoData.lat),
          lon: Number(geoData.lon),
        };
      }

      const readingDateLocal = getLocalDateInTimezone(location.timezone);

      const chartRes = await fetch("/api/chart/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          gender: validGender,
          date,
          time: time24,
          country: location.country,
          place: location.place,
          precision,
          locale,
          targetDateLocal: readingDateLocal,
          coordinates: {
            latitude: location.lat,
            longitude: location.lon,
            timezone: location.timezone,
          },
        }),
      });

      const chartData = await chartRes.json();
      if (!chartRes.ok) {
        const msg = chartData?.error ?? "Unable to compute birth chart.";
        setError(msg);
        onError?.(msg);
        return;
      }

      const newProfile: StoredBirthProfile = {
        id: `${chartData.chartHash}-${Date.now()}`,
        name: name.trim(),
        gender: validGender,
        date,
        time: time24,
        country: location.country,
        place: location.place,
        precision,
        location,
        chartHash: chartData.chartHash,
        chart: chartData.chart as ChartPayload,
      };

      const updated = [
        newProfile,
        ...profiles.filter((p) => p.chartHash !== newProfile.chartHash),
      ];
      persistProfiles(updated);

      onChartLoaded({
        chart: newProfile.chart,
        chartHash: newProfile.chartHash,
        cached: Boolean(chartData.cached),
        location,
        readingDateLocal,
        profileId: newProfile.id,
      });

      if (precision !== "exact") {
        setShowRectifier(true);
      }

      setName("");
      setGender("");
      setDate("");
      setHour12("");
      setMinute("");
      setPeriod("");
      setPlace("");
      setCountry("");
      setSelectedGeo(null);
      setFieldErrors({});
    } catch {
      const msg =
        locale === "ta"
          ? "ஜாதகக் கணக்கீட்டில் பிழை ஏற்பட்டது."
          : "Network error while computing chart.";
      setError(msg);
      onError?.(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSelectProfile(profile: StoredBirthProfile) {
    if (
      !profile.chart?.marriageDoubleTransits ||
      !profile.chart?.core?.birthPanchang
    ) {
      const refreshed = await refreshProfileChart(profile);
      if (refreshed) {
        persistProfiles(
          profiles.map((p) => (p.id === profile.id ? refreshed : p))
        );
        onChartLoaded({
          chart: refreshed.chart,
          chartHash: refreshed.chartHash,
          cached: false,
          location: refreshed.location,
          readingDateLocal: getLocalDateInTimezone(refreshed.location.timezone),
          profileId: refreshed.id,
        });
        return;
      }
    }

    onChartLoaded({
      chart: profile.chart,
      chartHash: profile.chartHash,
      cached: true,
      location: profile.location,
      readingDateLocal: getLocalDateInTimezone(profile.location.timezone),
      profileId: profile.id,
    });
  }

  function handleRemoveProfile(id: string) {
    const remaining = profiles.filter((p) => p.id !== id);
    persistProfiles(remaining);

    if (activeProfileId === id) {
      if (remaining.length > 0) {
        void handleSelectProfile(remaining[0]);
      } else {
        onActiveProfileRemoved();
      }
    }
  }

  function handleDeleteAllProfiles() {
    persistProfiles([]);
    try {
      for (const k of LEGACY_KEYS) {
        window.localStorage.removeItem(k);
      }
    } catch {
      // Ignore storage errors
    }
    onActiveProfileRemoved();
  }

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? null;

  async function applyTimeShift(
    profile: StoredBirthProfile,
    nextDate: string,
    nextTime24: string,
    newPrecision: "exact" | "approximate" | "unknown" = profile.precision
  ) {
    setAdjustingDelta(true);
    setError(null);
    try {
      const readingDateLocal = getLocalDateInTimezone(profile.location.timezone);
      const res = await fetch("/api/chart/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          gender: profile.gender,
          date: nextDate,
          time: nextTime24,
          country: profile.country,
          place: profile.place,
          precision: newPrecision,
          locale,
          targetDateLocal: readingDateLocal,
          coordinates: {
            latitude: profile.location.lat,
            longitude: profile.location.lon,
            timezone: profile.location.timezone,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Failed to adjust birth time.");
        return;
      }

      const updatedProfile: StoredBirthProfile = {
        ...profile,
        date: nextDate,
        time: nextTime24,
        precision: newPrecision,
        chartHash: data.chartHash,
        chart: data.chart as ChartPayload,
      };

      const nextList = profiles.map((p) =>
        p.id === profile.id ? updatedProfile : p
      );
      persistProfiles(nextList);

      onChartLoaded({
        chart: updatedProfile.chart,
        chartHash: updatedProfile.chartHash,
        cached: Boolean(data.cached),
        location: updatedProfile.location,
        readingDateLocal,
        profileId: updatedProfile.id,
      });

      if (showRectifier) {
        void loadRectificationMatrix(updatedProfile);
      }
    } catch {
      setError(
        locale === "ta"
          ? "நேரத் திருத்தத்தில் பிழை ஏற்பட்டது."
          : "Network error while adjusting birth time."
      );
    } finally {
      setAdjustingDelta(false);
    }
  }

  async function handleQuickDelta(deltaMinutes: number) {
    if (!activeProfile) return;
    const shifted = shiftBirthDateTime(
      activeProfile.date,
      activeProfile.time,
      deltaMinutes
    );
    await applyTimeShift(activeProfile, shifted.date, shifted.time);
  }

  async function loadRectificationMatrix(profile: StoredBirthProfile) {
    setRectifyLoading(true);
    try {
      const readingDateLocal = getLocalDateInTimezone(profile.location.timezone);
      const res = await fetch("/api/chart/rectify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          gender: profile.gender,
          date: profile.date,
          time: profile.time,
          country: profile.country,
          place: profile.place,
          precision: profile.precision,
          locale,
          targetDateLocal: readingDateLocal,
          coordinates: {
            latitude: profile.location.lat,
            longitude: profile.location.lon,
            timezone: profile.location.timezone,
          },
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setRectifyVariants((data.variants ?? []) as RectifyVariant[]);
    } catch {
      // Ignore transient error
    } finally {
      setRectifyLoading(false);
    }
  }

  const inputClass = (field: FormField) =>
    `rounded-lg border px-3 py-2 text-xs text-[#2a1215] bg-[#fffdf8] placeholder:text-[#9c8674] focus:outline-none ${
      fieldErrors[field]
        ? "border-[#b91c1c] bg-[#fef2f2] ring-2 ring-[#fecaca]"
        : "border-[#dfd0b8] focus:border-[#c98a1f] focus:ring-2 focus:ring-[#e4a93c]/30"
    }`;

  return (
    <section className="temple-card rounded-3xl p-5 text-[#2a1215] sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-extrabold tracking-wide text-[#3f1452]">
          {locale === "ta" ? "பிறப்பு விவரங்கள்" : "Birth Details"}
        </h2>
        <p className="text-xs text-[#6f5748]">
          {locale === "ta"
            ? "பெயர், பாலினம், பிறந்த தேதி, நேரம் (AM / PM), ஊர் (தானாக நாடு & மண்டலம் நிரப்பப்படும்) அனைத்தையும் உள்ளிடவும்."
            : "Enter Name, Gender, Date of Birth, Time (AM / PM), and Place (auto-fills Country & Timezone)."}
        </p>
      </div>

      {/* Entry Form */}
      <form
        noValidate
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#eadcc6] bg-[#fdf9f2] p-4"
      >
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "பெயர் *" : "Name *"}
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFieldErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder={locale === "ta" ? "முழுப் பெயர்" : "Full name"}
              className={inputClass("name")}
            />
            {fieldErrors.name && (
              <span className="text-[10px] font-semibold text-[#7f1d1d]">
                ! {fieldErrors.name}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "பாலினம் *" : "Gender *"}
            </span>
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value as GenderOption | "");
                setFieldErrors((p) => ({ ...p, gender: undefined }));
              }}
              className={inputClass("gender")}
            >
              <option value="">
                {locale === "ta" ? "-- தேர்வு --" : "-- Select --"}
              </option>
              <option value="male">{GENDER_LABELS.male[locale]}</option>
              <option value="female">{GENDER_LABELS.female[locale]}</option>
              <option value="other">{GENDER_LABELS.other[locale]}</option>
            </select>
            {fieldErrors.gender && (
              <span className="text-[10px] font-semibold text-[#7f1d1d]">
                ! {fieldErrors.gender}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "பிறந்த தேதி *" : "Date of Birth *"}
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setFieldErrors((p) => ({ ...p, date: undefined }));
              }}
              className={inputClass("date")}
            />
            {fieldErrors.date && (
              <span className="text-[10px] font-semibold text-[#7f1d1d]">
                ! {fieldErrors.date}
              </span>
            )}
          </label>

          <div className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta"
                ? "பிறந்த நேரம் (AM / PM) *"
                : "Birth Time (AM / PM) *"}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <select
                aria-label="Hour"
                value={hour12}
                onChange={(e) => {
                  setHour12(e.target.value);
                  setFieldErrors((p) => ({ ...p, time: undefined }));
                }}
                className={inputClass("time")}
              >
                <option value="">{locale === "ta" ? "மணி" : "Hr"}</option>
                {HOURS_12.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>

              <select
                aria-label="Minute"
                value={minute}
                onChange={(e) => {
                  setMinute(e.target.value);
                  setFieldErrors((p) => ({ ...p, time: undefined }));
                }}
                className={inputClass("time")}
              >
                <option value="">{locale === "ta" ? "நிமி" : "Min"}</option>
                {MINUTES_60.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                aria-label="AM or PM"
                value={period}
                onChange={(e) => {
                  setPeriod(e.target.value as Meridiem | "");
                  setFieldErrors((p) => ({ ...p, time: undefined }));
                }}
                className={inputClass("time")}
              >
                <option value="">AM/PM</option>
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
            {fieldErrors.time && (
              <span className="text-[10px] font-semibold text-[#7f1d1d]">
                ! {fieldErrors.time}
              </span>
            )}
          </div>

          <div className="relative">
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-[#4a262a]">
                {locale === "ta"
                  ? "பிறந்த ஊர் (தானாக) *"
                  : "Place / City (Autofill) *"}
              </span>
              <input
                type="text"
                value={place}
                onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                onChange={(e) => {
                  setPlace(e.target.value);
                  setSelectedGeo(null);
                  setFieldErrors((p) => ({ ...p, place: undefined }));
                }}
                placeholder={
                  locale === "ta" ? "எ.கா. Coimbatore" : "Type city, e.g. Madurai"
                }
                className={inputClass("place")}
              />
              {fieldErrors.place && (
                <span className="text-[10px] font-semibold text-[#7f1d1d]">
                  ! {fieldErrors.place}
                </span>
              )}
            </label>

            {loadingGeo && (
              <p className="mt-1 text-[10px] font-medium text-[#6a2880]">
                {locale === "ta" ? "ஊர் தேடுகிறது…" : "Searching places…"}
              </p>
            )}

            {showDropdown && suggestions.length > 0 && (
              <ul
                role="listbox"
                className="absolute z-50 mt-1 max-h-56 w-72 overflow-auto rounded-xl border-2 border-[#d6b26a] bg-white shadow-2xl"
              >
                {suggestions.map((opt) => (
                  <li key={opt.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectGeo(opt)}
                      className="flex w-full flex-col gap-0.5 border-b border-[#f5ebdc] px-3 py-2 text-left text-xs hover:bg-[#fff7e2]"
                    >
                      <span className="font-semibold text-[#2b1038]">
                        {opt.label}
                      </span>
                      <span className="text-[10px] text-[#6a2880]">
                        {opt.latitude.toFixed(2)}°, {opt.longitude.toFixed(2)}° ·{" "}
                        {opt.timezone}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {selectedGeo && (
              <p className="mt-1 text-[10px] font-semibold text-[#3f1452]">
                ✓ {selectedGeo.latitude.toFixed(2)}°,{" "}
                {selectedGeo.longitude.toFixed(2)}° · {selectedGeo.timezone}
              </p>
            )}
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "நாடு *" : "Country *"}
            </span>
            <input
              type="text"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setFieldErrors((p) => ({ ...p, country: undefined }));
              }}
              placeholder={
                locale === "ta" ? "தானாக நிரப்பப்படும்" : "Auto-filled / India"
              }
              className={inputClass("country")}
            />
            {fieldErrors.country && (
              <span className="text-[10px] font-semibold text-[#7f1d1d]">
                ! {fieldErrors.country}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[#4a262a]">
              {locale === "ta" ? "நேரத் துல்லியம்" : "Time Precision"}
            </span>
            <select
              value={precision}
              onChange={(e) =>
                setPrecision(e.target.value as typeof precision)
              }
              className="rounded-lg border border-[#dfd0b8] bg-[#fffdf8] px-3 py-2 text-xs text-[#2b1038] focus:border-[#c98a1f] focus:outline-none focus:ring-2 focus:ring-[#e4a93c]/30"
            >
              <option value="exact">{PRECISION_LABELS.exact[locale]}</option>
              <option value="approximate">
                {PRECISION_LABELS.approximate[locale]}
              </option>
              <option value="unknown">
                {PRECISION_LABELS.unknown[locale]}
              </option>
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="btn-blue inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
            >
              <Plus className="h-4 w-4 text-yellow-300" />
              <span>
                {submitting
                  ? locale === "ta"
                    ? "கணிக்கிறது…"
                    : "Computing…"
                  : locale === "ta"
                    ? "ஜாதகம் கணிக்க"
                    : "Compute Kundali"}
              </span>
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-3 rounded-lg border-2 border-[#eab308] bg-[#fffbeb] px-3 py-2 text-xs font-semibold text-[#2b1038]">
            {error}
          </p>
        )}
      </form>

      {/* Saved Profiles Table + Privacy Notice + Delete All */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#eadcc6] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e6d5] bg-[#fffaf0] px-4 py-2 text-[11px] text-[#6f5748]">
          <span>
            {locale === "ta"
              ? "🔒 சேமிக்கப்பட்ட ஜாதகங்கள் உங்கள் உலாவியில் (localStorage) மட்டுமே சேமிக்கப்படுகின்றன."
              : "🔒 Saved birth profiles are stored locally in your browser (localStorage) only."}
          </span>
          {profiles.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteAllProfiles}
              className="inline-flex items-center gap-1 rounded-lg border border-[#d6a9ad] bg-white px-2.5 py-1 text-[11px] font-bold text-[#7f1d1d] transition hover:bg-[#fef2f2]"
            >
              <Trash2 className="h-3 w-3" />
              <span>
                {locale === "ta" ? "அனைத்தையும் நீக்கு" : "Delete All"}
              </span>
            </button>
          )}
        </div>
        {profiles.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-slate-500">
            {locale === "ta"
              ? "சேமிக்கப்பட்ட பிறப்பு விவரங்கள் எதுவும் இல்லை. மேலே அனைத்து விவரங்களையும் உள்ளிட்டு 'ஜாதகம் கணிக்க' என்பதை அழுத்தவும்."
              : "No saved birth records yet. Fill in all required details above and click Compute Kundali."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gradient-to-r from-[#240a34] via-[#3f1452] to-[#531c68] text-[11px] uppercase tracking-wider text-[#ffe49c]">
                  <th className="px-4 py-2.5">
                    {locale === "ta" ? "பெயர்" : "Name"}
                  </th>
                  <th className="px-3 py-2.5">
                    {locale === "ta" ? "பாலினம்" : "Gender"}
                  </th>
                  <th className="px-3 py-2.5">
                    {locale === "ta" ? "பிறந்த தேதி" : "Date of Birth"}
                  </th>
                  <th className="px-3 py-2.5">
                    {locale === "ta" ? "நேரம் (AM/PM)" : "Time (AM/PM)"}
                  </th>
                  <th className="px-3 py-2.5">
                    {locale === "ta" ? "துல்லியம்" : "Precision"}
                  </th>
                  <th className="px-3 py-2.5">
                    {locale === "ta" ? "நாடு & ஊர்" : "Place & Country"}
                  </th>
                  <th className="px-3 py-2.5">
                    {locale === "ta"
                      ? "ஆயத்தொலைவு & மண்டலம்"
                      : "Coordinates & Timezone"}
                  </th>
                  <th className="px-4 py-2.5 text-right">
                    {locale === "ta" ? "செயல்கள்" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100">
                {profiles.map((profile) => {
                  const isActive = activeProfileId === profile.id;
                  return (
                    <tr
                      key={profile.id}
                      className={
                        isActive
                          ? "bg-yellow-50/90"
                          : "transition-colors hover:bg-[#faf4fd]"
                      }
                    >
                      <td className="px-4 py-2.5 font-bold text-[#2b1038]">
                        {profile.name}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {GENDER_LABELS[profile.gender]?.[locale] ??
                          profile.gender}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">
                        {profile.date}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-[#3f1452]">
                        {format12HourTime(profile.time)}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {PRECISION_LABELS[profile.precision]?.[locale] ??
                          profile.precision}
                      </td>
                      <td className="px-3 py-2.5 text-slate-800">
                        {profile.place}, {profile.country}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#6a2880]" />
                          {profile.location.lat.toFixed(2)}°,{" "}
                          {profile.location.lon.toFixed(2)}° ·{" "}
                          {profile.location.timezone}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleSelectProfile(profile)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                              isActive
                                ? "bg-[#f4be44] text-[#2b1038] ring-1 ring-[#3f1452]/20"
                                : "btn-blue"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            <span>
                              {isActive
                                ? locale === "ta"
                                  ? "செயலில்"
                                  : "Active"
                                : locale === "ta"
                                  ? "பார்க்க"
                                  : "Load"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveProfile(profile.id)}
                            aria-label={`Remove ${profile.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#d6c2e4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3f1452] transition hover:bg-[#fff7e2]"
                          >
                            <Trash2 className="h-3 w-3 text-[#6a2880]" />
                            <span>{locale === "ta" ? "நீக்கு" : "Remove"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ±15m / ±30m Birth Time Adjustment Bar */}
      {activeProfile && (
        <div className="mt-4 rounded-xl border border-yellow-400 bg-yellow-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#3f1452]" />
              <div>
                <p className="text-xs font-bold text-[#2b1038]">
                  {locale === "ta"
                    ? `பிறப்பு நேரத் திருத்தம் & ±15 / ±30 நிமிட சோதனை (${activeProfile.name} · ${format12HourTime(activeProfile.time)})`
                    : `Birth Time Adjustment & ±15m / ±30m Exactness Finder (${activeProfile.name} · ${format12HourTime(activeProfile.time)})`}
                </p>
                <p className="text-[11px] text-slate-700">
                  {locale === "ta"
                    ? "சரியான நேரம் தெரியாதபோது ±15 அல்லது ±30 நிமிடங்கள் மாற்றி லக்னம் / நவாம்சம் / நட்சத்திரப் பாதம் மாறுகிறதா எனப் பார்த்து புதுப்பிக்கலாம்."
                    : "Shift by ±15m or ±30m or compare all shifts to verify Lagna, D9 Navamsha, and Pada."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {([-30, -15, 15, 30] as const).map((delta) => (
                <button
                  key={delta}
                  type="button"
                  disabled={adjustingDelta}
                  onClick={() => void handleQuickDelta(delta)}
                  className="rounded-lg border border-[#d6c2e4] bg-white px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#3f1452] transition hover:bg-[#3f1452] hover:text-white disabled:opacity-40"
                >
                  {delta > 0 ? `+${delta}m` : `${delta}m`}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  const next = !showRectifier;
                  setShowRectifier(next);
                  if (next && rectifyVariants.length === 0) {
                    void loadRectificationMatrix(activeProfile);
                  }
                }}
                className="btn-blue inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-yellow-300" />
                <span>
                  {showRectifier
                    ? locale === "ta"
                      ? "ஒப்பீட்டை மறை"
                      : "Hide ±30m Table"
                    : locale === "ta"
                      ? "±15 / ±30 நிமிட ஒப்பீடு காண்க"
                      : "Compare ±15m / ±30m"}
                </span>
              </button>
            </div>
          </div>

          {showRectifier && (
            <div className="mt-4 overflow-hidden rounded-xl border border-[#e7d4b3] bg-white">
              {rectifyLoading ? (
                <div className="p-4 text-center text-xs font-medium text-[#3f1452]">
                  {locale === "ta"
                    ? "-30 நிமிடம் முதல் +30 நிமிடம் வரை லக்னம் & நவாம்சம் கணிக்கப்படுகிறது…"
                    : "Computing -30m to +30m Lagna, D9 Navamsha & Nakshatra sensitivity…"}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#f6effa] text-[11px] uppercase tracking-wider text-[#2b1038]">
                        <th className="px-4 py-2.5">
                          {locale === "ta" ? "மாற்றம்" : "Shift"}
                        </th>
                        <th className="px-3 py-2.5">
                          {locale === "ta"
                            ? "தேதி & நேரம் (AM/PM)"
                            : "Date & Time (AM/PM)"}
                        </th>
                        <th className="px-3 py-2.5">
                          {locale === "ta"
                            ? "லக்னம் & பாகை"
                            : "Lagna & Degree"}
                        </th>
                        <th className="px-3 py-2.5">
                          {locale === "ta"
                            ? "நவாம்ச (D9) லக்னம்"
                            : "D9 Navamsha Lagna"}
                        </th>
                        <th className="px-3 py-2.5">
                          {locale === "ta"
                            ? "ராசி & நட்சத்திரம்"
                            : "Rashi & Nakshatra"}
                        </th>
                        <th className="px-4 py-2.5 text-right">
                          {locale === "ta" ? "புதுப்பி" : "Apply"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blue-100">
                      {rectifyVariants.map((v) => {
                        const isCurrent = v.offsetMinutes === 0;
                        return (
                          <tr
                            key={v.offsetMinutes}
                            className={
                              isCurrent ? "bg-[#fffbeb]" : "hover:bg-[#faf4fd]"
                            }
                          >
                            <td className="px-4 py-2 font-mono font-bold text-[#2b1038]">
                              {v.offsetMinutes === 0
                                ? locale === "ta"
                                  ? "தற்போது (0m)"
                                  : "Current (0m)"
                                : v.offsetMinutes > 0
                                  ? `+${v.offsetMinutes}m`
                                  : `${v.offsetMinutes}m`}
                            </td>
                            <td className="px-3 py-2 font-mono text-slate-800">
                              {v.date} · {v.time12}
                            </td>
                            <td className="px-3 py-2 font-bold text-[#2b1038]">
                              {formatRashi(v.lagna, locale)} (
                              {v.lagnaDegree.toFixed(1)}°)
                            </td>
                            <td className="px-3 py-2 font-medium text-[#3f1452]">
                              {formatRashi(v.d9Lagna, locale)}
                            </td>
                            <td className="px-3 py-2 text-slate-700">
                              {formatRashi(v.rashi, locale)} ·{" "}
                              {formatNakshatra(v.nakshatra, locale)} P{v.pada}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {isCurrent ? (
                                <span className="rounded-md bg-[#f4be44] px-2.5 py-1 text-[11px] font-bold text-[#2b1038]">
                                  {locale === "ta" ? "நடப்பு" : "Active"}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={adjustingDelta}
                                  onClick={() =>
                                    void applyTimeShift(
                                      activeProfile,
                                      v.date,
                                      v.time24,
                                      "exact"
                                    )
                                  }
                                  className="btn-blue rounded-lg px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40"
                                >
                                  {locale === "ta"
                                    ? "இந்த நேரத்தைப் புதுப்பிக்க"
                                    : "Update to This Time"}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
