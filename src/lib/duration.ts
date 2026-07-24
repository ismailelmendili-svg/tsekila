export function parseVisitMinutes(visit: string): number {
  const match = visit.match(/([\d.]+)\s*(hrs?|hours?|mins?|minutes?)/i);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  return unit.startsWith("h") ? Math.round(value * 60) : Math.round(value);
}

export function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}
