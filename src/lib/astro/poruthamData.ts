export interface NakshatraPoruthamMeta {
  index: number;
  name: string;
  nameTa: string;
  rajjuEn: "Sirasu (Head)" | "Kanda (Neck)" | "Udhara (Stomach)" | "Ooru (Thigh/Waist)" | "Pada (Feet)";
  rajjuTa: string;
  ganaEn: "Deva" | "Manushya" | "Rakshasa";
  ganaTa: string;
  nadiEn: "Aadi (Vata)" | "Madhya (Pitta)" | "Antya (Kapha)";
  nadiTa: string;
  yoniEn: string;
  yoniTa: string;
}

const RAJJU_TA: Record<NakshatraPoruthamMeta["rajjuEn"], string> = {
  "Sirasu (Head)": "சிரசு ரஜ்ஜு (தலை)",
  "Kanda (Neck)": "கண்ட ரஜ்ஜு (கழுத்து)",
  "Udhara (Stomach)": "உதர ரஜ்ஜு (வயிறு)",
  "Ooru (Thigh/Waist)": "ஊரு ரஜ்ஜு (இடை/தொடை)",
  "Pada (Feet)": "பாத ரஜ்ஜு (பாதம்)",
};

const GANA_TA: Record<NakshatraPoruthamMeta["ganaEn"], string> = {
  Deva: "தேவ கணம்",
  Manushya: "மனுஷ கணம்",
  Rakshasa: "ராட்சத கணம்",
};

const NADI_TA: Record<NakshatraPoruthamMeta["nadiEn"], string> = {
  "Aadi (Vata)": "ஆதி நாடி (வாதம்)",
  "Madhya (Pitta)": "மத்திய நாடி (பித்தம்)",
  "Antya (Kapha)": "அந்திய நாடி (கபம்)",
};

const RAW_PORUTHAM: Array<{
  name: string;
  nameTa: string;
  rajju: NakshatraPoruthamMeta["rajjuEn"];
  gana: NakshatraPoruthamMeta["ganaEn"];
  nadi: NakshatraPoruthamMeta["nadiEn"];
  yoniEn: string;
  yoniTa: string;
}> = [
  { name: "Ashwini", nameTa: "அஸ்வினி", rajju: "Pada (Feet)", gana: "Deva", nadi: "Aadi (Vata)", yoniEn: "Horse", yoniTa: "குதிரை" },
  { name: "Bharani", nameTa: "பரணி", rajju: "Ooru (Thigh/Waist)", gana: "Manushya", nadi: "Madhya (Pitta)", yoniEn: "Elephant", yoniTa: "யானை" },
  { name: "Krittika", nameTa: "கார்த்திகை", rajju: "Udhara (Stomach)", gana: "Rakshasa", nadi: "Antya (Kapha)", yoniEn: "Goat", yoniTa: "ஆடு" },
  { name: "Rohini", nameTa: "ரோகிணி", rajju: "Kanda (Neck)", gana: "Manushya", nadi: "Antya (Kapha)", yoniEn: "Serpent", yoniTa: "பாம்பு" },
  { name: "Mrigashira", nameTa: "மிருகசீரிடம்", rajju: "Sirasu (Head)", gana: "Deva", nadi: "Madhya (Pitta)", yoniEn: "Serpent", yoniTa: "பாம்பு" },
  { name: "Ardra", nameTa: "திருவாதிரை", rajju: "Kanda (Neck)", gana: "Manushya", nadi: "Aadi (Vata)", yoniEn: "Dog", yoniTa: "நாய்" },
  { name: "Punarvasu", nameTa: "புனர்பூசம்", rajju: "Udhara (Stomach)", gana: "Deva", nadi: "Aadi (Vata)", yoniEn: "Cat", yoniTa: "பூனை" },
  { name: "Pushya", nameTa: "பூசம்", rajju: "Ooru (Thigh/Waist)", gana: "Deva", nadi: "Madhya (Pitta)", yoniEn: "Goat", yoniTa: "ஆடு" },
  { name: "Ashlesha", nameTa: "ஆயில்யம்", rajju: "Pada (Feet)", gana: "Rakshasa", nadi: "Antya (Kapha)", yoniEn: "Cat", yoniTa: "பூனை" },
  { name: "Magha", nameTa: "மகம்", rajju: "Pada (Feet)", gana: "Rakshasa", nadi: "Antya (Kapha)", yoniEn: "Rat", yoniTa: "எலி" },
  { name: "Purva Phalguni", nameTa: "பூரம்", rajju: "Ooru (Thigh/Waist)", gana: "Manushya", nadi: "Madhya (Pitta)", yoniEn: "Rat", yoniTa: "எலி" },
  { name: "Uttara Phalguni", nameTa: "உத்திரம்", rajju: "Udhara (Stomach)", gana: "Manushya", nadi: "Aadi (Vata)", yoniEn: "Cow", yoniTa: "பசு" },
  { name: "Hasta", nameTa: "ஹஸ்தம்", rajju: "Kanda (Neck)", gana: "Deva", nadi: "Aadi (Vata)", yoniEn: "Buffalo", yoniTa: "எருமை" },
  { name: "Chitra", nameTa: "சித்திரை", rajju: "Sirasu (Head)", gana: "Rakshasa", nadi: "Madhya (Pitta)", yoniEn: "Tiger", yoniTa: "புலி" },
  { name: "Swati", nameTa: "சுவாதி", rajju: "Kanda (Neck)", gana: "Deva", nadi: "Antya (Kapha)", yoniEn: "Buffalo", yoniTa: "எருமை" },
  { name: "Vishakha", nameTa: "விசாகம்", rajju: "Udhara (Stomach)", gana: "Rakshasa", nadi: "Antya (Kapha)", yoniEn: "Tiger", yoniTa: "புலி" },
  { name: "Anuradha", nameTa: "அனுஷம்", rajju: "Ooru (Thigh/Waist)", gana: "Deva", nadi: "Madhya (Pitta)", yoniEn: "Deer", yoniTa: "மான்" },
  { name: "Jyeshtha", nameTa: "கேட்டை", rajju: "Pada (Feet)", gana: "Rakshasa", nadi: "Aadi (Vata)", yoniEn: "Deer", yoniTa: "மான்" },
  { name: "Mula", nameTa: "மூலம்", rajju: "Pada (Feet)", gana: "Rakshasa", nadi: "Aadi (Vata)", yoniEn: "Dog", yoniTa: "நாய்" },
  { name: "Purva Ashadha", nameTa: "பூராடம்", rajju: "Ooru (Thigh/Waist)", gana: "Manushya", nadi: "Madhya (Pitta)", yoniEn: "Monkey", yoniTa: "குரங்கு" },
  { name: "Uttara Ashadha", nameTa: "உத்திராடம்", rajju: "Udhara (Stomach)", gana: "Manushya", nadi: "Antya (Kapha)", yoniEn: "Mongoose", yoniTa: "கீரி" },
  { name: "Shravana", nameTa: "திருவோணம்", rajju: "Kanda (Neck)", gana: "Deva", nadi: "Antya (Kapha)", yoniEn: "Monkey", yoniTa: "குரங்கு" },
  { name: "Dhanishta", nameTa: "அவிட்டம்", rajju: "Sirasu (Head)", gana: "Rakshasa", nadi: "Madhya (Pitta)", yoniEn: "Lion", yoniTa: "சிங்கம்" },
  { name: "Shatabhisha", nameTa: "சதயம்", rajju: "Kanda (Neck)", gana: "Rakshasa", nadi: "Aadi (Vata)", yoniEn: "Horse", yoniTa: "குதிரை" },
  { name: "Purva Bhadrapada", nameTa: "பூரட்டாதி", rajju: "Udhara (Stomach)", gana: "Manushya", nadi: "Aadi (Vata)", yoniEn: "Lion", yoniTa: "சிங்கம்" },
  { name: "Uttara Bhadrapada", nameTa: "உத்திரட்டாதி", rajju: "Ooru (Thigh/Waist)", gana: "Manushya", nadi: "Madhya (Pitta)", yoniEn: "Cow", yoniTa: "பசு" },
  { name: "Revati", nameTa: "ரேவதி", rajju: "Pada (Feet)", gana: "Deva", nadi: "Antya (Kapha)", yoniEn: "Elephant", yoniTa: "யானை" },
];

export const NAKSHATRA_PORUTHAM: NakshatraPoruthamMeta[] = RAW_PORUTHAM.map(
  (r, idx) => ({
    index: idx,
    name: r.name,
    nameTa: r.nameTa,
    rajjuEn: r.rajju,
    rajjuTa: RAJJU_TA[r.rajju],
    ganaEn: r.gana,
    ganaTa: GANA_TA[r.gana],
    nadiEn: r.nadi,
    nadiTa: NADI_TA[r.nadi],
    yoniEn: r.yoniEn,
    yoniTa: r.yoniTa,
  })
);

export function getPoruthamProfile(nakshatraName: string): {
  self: NakshatraPoruthamMeta;
  recommendedMatches: NakshatraPoruthamMeta[];
} {
  const clean = nakshatraName.replace(/\s+/g, "").toLowerCase();
  const self =
    NAKSHATRA_PORUTHAM.find(
      (n) => n.name.replace(/\s+/g, "").toLowerCase() === clean
    ) ?? NAKSHATRA_PORUTHAM[0];

  // Classic compatibility shortlist: different Rajju, different Nadi, harmonious Gana
  const recommendedMatches = NAKSHATRA_PORUTHAM.filter((cand) => {
    if (cand.name === self.name) return false;
    if (cand.rajjuEn === self.rajjuEn) return false;
    if (cand.nadiEn === self.nadiEn) return false;
    // Prefer same Gana or Deva+Manushya harmony
    if (cand.ganaEn === self.ganaEn) return true;
    if (
      (self.ganaEn === "Deva" && cand.ganaEn === "Manushya") ||
      (self.ganaEn === "Manushya" && cand.ganaEn === "Deva")
    ) {
      return true;
    }
    return false;
  }).slice(0, 8);

  return { self, recommendedMatches };
}
