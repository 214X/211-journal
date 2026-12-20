import type { Locale } from "@/i18n/getContent";

// "2026-12-20" → "20 Aralık 2026" / "December 20, 2026"
// timeZone UTC: dates are plain days, so they never shift by a day in another time zone
export function formatDate(date: string, locale: Locale) {
    return new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(date));
}
