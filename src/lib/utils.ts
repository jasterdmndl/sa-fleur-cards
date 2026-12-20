export function formatShortDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function getBaseUrl(originOverride?: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (originOverride) {
    return originOverride.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}
