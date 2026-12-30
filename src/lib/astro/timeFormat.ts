export type Meridiem = "AM" | "PM";

export function to24HourString(
  hour12Input: string | number,
  minuteInput: string | number,
  period: Meridiem
): string {
  const h12 = Math.max(1, Math.min(12, Number(hour12Input) || 12));
  const min = Math.max(0, Math.min(59, Number(minuteInput) || 0));

  let h24 = h12 % 12;
  if (period === "PM") {
    h24 += 12;
  }

  return `${String(h24).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function to12HourParts(time24: string): {
  hour12: number;
  minute: number;
  period: Meridiem;
} {
  const [hhStr, mmStr] = (time24 || "00:00").split(":");
  const h24 = Math.max(0, Math.min(23, Number(hhStr) || 0));
  const minute = Math.max(0, Math.min(59, Number(mmStr) || 0));

  const period: Meridiem = h24 >= 12 ? "PM" : "AM";
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;

  return { hour12, minute, period };
}

export function format12HourTime(time24: string): string {
  const { hour12, minute, period } = to12HourParts(time24);
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(
    2,
    "0"
  )} ${period}`;
}

export function shiftBirthDateTime(
  dateYmd: string,
  time24: string,
  deltaMinutes: number
): { date: string; time: string } {
  const [y, m, d] = dateYmd.split("-").map(Number);
  const [hh, mm] = time24.split(":").map(Number);

  const utcMs = Date.UTC(y, m - 1, d, hh, mm) + deltaMinutes * 60_000;
  const dt = new Date(utcMs);

  const outDate = [
    dt.getUTCFullYear(),
    String(dt.getUTCMonth() + 1).padStart(2, "0"),
    String(dt.getUTCDate()).padStart(2, "0"),
  ].join("-");

  const outTime = [
    String(dt.getUTCHours()).padStart(2, "0"),
    String(dt.getUTCMinutes()).padStart(2, "0"),
  ].join(":");

  return { date: outDate, time: outTime };
}
