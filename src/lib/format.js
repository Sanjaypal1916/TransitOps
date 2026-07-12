const LOCALE = "en-US";

export function formatNumber(value) {
  if (value == null || Number.isNaN(Number(value))) return "0";
  return Number(value).toLocaleString(LOCALE);
}

export function formatCurrency(value) {
  return `$${formatNumber(value)}`;
}

export function formatDate(value, options = { month: "short", day: "numeric", year: "numeric" }) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(LOCALE, options);
}

export function formatChartDate(value) {
  return new Date(value).toLocaleDateString(LOCALE, { month: "short", day: "numeric" });
}

export function formatMonthYear(value) {
  return new Date(value).toLocaleDateString(LOCALE, { month: "short", year: "2-digit" });
}
