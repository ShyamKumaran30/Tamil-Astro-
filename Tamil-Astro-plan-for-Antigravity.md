# Tamil Astro: Research and Build Plan

Site: https://tamil-astro-01.shyamgjk.workers.dev/ (Next.js on Cloudflare Workers)  
Prepared: 30 December 2026.

## Instructions for the coding agent

- Read the existing code first and report what you find before changing anything.
- Do one task at a time, on a new Git branch. Run the build and tests before asking for a merge.
- Never commit API keys or user birth data.
- The calculation code produces every astrological value. An AI model only explains those values.
- If you cannot verify a porutham or dosham rule, list it for the owner to confirm. Do not invent rules.

## 1. What has and has not been checked

- Checked: the home page text (bilingual labels, birth details form, list of promised features, disclaimer).
- Not checked: the site's results, source code, design, mobile layout and speed.
- Astrological predictions, such as marriage age, have no scientific validation. Testing can only show that the calculations are right and that the chosen traditional rules are applied correctly.

## 2. Task 1: verify the calculations

Reference values below were computed with Swiss Ephemeris (Moshier mode), Lahiri ayanamsa, mean node, whole-sign lagna, IST (UTC+5:30). Confirm the Thirukanitha settings your site intends to use, because other settings give different values. Vakya results will differ.

| Item | Test A | Test B | Test C |
| :--- | :--- | :--- | :--- |
| Place | Coimbatore (11.0168, 76.9558) | Chennai (13.0827, 80.2707) | Madurai (9.9252, 78.1198) |
| Date, time | 15 Aug 1995, 06:30 AM | 14 Jan 1988, 11:45 PM | 29 Feb 2004, 12:00 PM |
| Lagna | Simmam 1°27' | Kanni 23°32' | Rishabam 15°48' |
| Moon (rasi) | Meenam 22°47' | Thulam 29°37' | Rishabam 28°18' |
| Nakshatra, pada | Revathi 2 | Visakam 3 | Mirugasirisham 2 |
| Dasa at birth, balance | Mercury, about 9y 2m 10d | Jupiter, about 4y 5m 11d | Mars, about 4y 4m 19d |
| Sun | Kadagam 27°57' | Magaram 0°06' | Kumbam 16°05' |
| Mars | Kanni 21°13' | Viruchigam 10°23' | Mesham 22°35' |
| Mercury | Simmam 14°59' | Magaram 13°45' | Kumbam 12°49' |
| Jupiter | Viruchigam 11°57' | Meenam 27°37' | Simmam 20°33' |
| Venus | Kadagam 26°19' | Kumbam 5°11' | Meenam 29°56' |
| Saturn | Kumbam 29°42' | Dhanusu 3°19' | Mithunam 12°25' |
| Rahu | Thulam 5°59' | Meenam 2°44' | Mesham 20°39' |

Ketu is exactly opposite Rahu.

Acceptance:
- Signs, nakshatra and pada match. Longitudes are within 0°05' (Moon and lagna within 0°10').
- Dasa balance is within about a month. Different year-length conventions shift it slightly.
- Automated tests cover these three cases.

Also test:
- Times just before and after midnight, and just before and after a lagna or nakshatra change.
- Births outside India, including daylight saving time.
- Old Indian dates, especially 1942 to 1945, when clocks differed from today's IST.
- "Unknown time": show which results are uncertain instead of presenting them as exact.
- 10 porutham and D9: build test cases confirmed by a trusted astrologer.

## 3. Panchangam: what to build and how to test it

Rules for the code:
- Calculate for the user's place and date from real planet positions, not a fixed table or a fixed 6:00 AM sunrise.
- Show the tithi, nakshatra, yoga and karana running at sunrise, each with its end time and the next one. Vara is the weekday, counted from sunrise.
- Solve end times by searching for the exact boundary. Handle two changes in one day, and skipped or repeated tithis.
- Rahu kalam, yamagandam and gulikai: divide sunrise to sunset into 8 parts.
- Tamil month and date: based on the Sun's entry into each sidereal sign.
- State the settings on the page: ayanamsa, Thirukanitha, sunrise definition, place and timezone.
- Festivals, nalla neram and gowri panchangam follow rules that vary. Confirm them against a named source before showing them.

Test case: **Wednesday 30 December 2026, Coimbatore, IST** (Lahiri; sunrise at the Sun's upper limb with refraction). Allow about 3 minutes difference.

| Item | Expected |
| :--- | :--- |
| Sunrise, sunset | 06:40, 18:09 |
| Tamil date | Margazhi 15 |
| Tithi | Krishna Saptami until 12:37 |
| Nakshatra | Uthiram until 15:37 |
| Yoga | Saubhagya until 13:42 |
| Karana at sunrise | Bava until 12:37 |
| Rahu kalam | 12:25 to 13:51 |
| Yamagandam | 08:06 to 09:32 |
| Gulikai | 10:58 to 12:25 |

## 4. Task 2: privacy, safety and licensing

- Find where "saved profiles" are stored. Say so on the page, and add delete and delete-all.
- Keep names and birth details out of logs, URLs and analytics.
- India's DPDP Rules bring the main consent, notice and children's data duties into force on 13 May 2027. Plan a clear notice, consent, deletion, and parental consent for under-18s. Get legal advice if you store data on a server.
- Confirm third-party ephemeris library licenses (current build uses `astronomy-engine` under MIT — no AGPL/GPL libraries).
- Show marriage age as traditional guidance. Do not predict death, disease or disaster, and do not sell fear-based remedies.

## 5. AI design

Flow: form → calculation code → structured chart data (JSON) → AI model → explanation in Tamil or English.

- Phase A, chart explainer: single model call, chart values only (never names/birth details), rate limit, spend cap, fallback, refusal of medical/legal/financial predictions.
- Phase B, assistant with tools: `compute_kundali`, `check_porutham`, `get_panchangam`, `find_temples`.
- Phase C, public MCP server: only if other AI apps need to use your tools.
- Compare Cloudflare Workers AI vs Gemini API on 20 real Tamil questions with a fluent Tamil reader.

## 6. Order of work

| Order | Work | Done when |
| :--- | :--- | :--- |
| 1 | Calculation tests | Section 2 & 3 pass |
| 2 | Privacy, licence, disclaimers | Section 4 is resolved |
| 3 | Mobile layout, speed, accessibility, errors | Works on a low-cost Android phone |
| 4 | Chart explainer (Phase A) | Tamil reviewer approves the 20 answers |
| 5 | Temple trail and PDF share | Five real users can use them without help |
| 6 | SEO, PWA, domain | Pages indexed |
| 7 | Tools and MCP (Phases B, C) | Only if users need them |
