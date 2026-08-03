import type { Accent, Preferences } from "@/lib/types";

const TRAVELER_LABEL = {
  solo: "Solo",
  couple: "Couple",
  family: "Family",
  friends: "Friends",
} as const;

const BUDGET_LABEL = {
  low: "Easy on the wallet",
  mid: "Comfortable",
  high: "Treat yourself",
} as const;

const PACE_LABEL = {
  relaxed: "Relaxed",
  balanced: "Balanced",
  packed: "Packed",
} as const;

const INTEREST_LABEL = {
  history: "History",
  food: "Food",
  crafts: "Art & crafts",
  nature: "Nature",
  nightlife: "Nightlife",
  shopping: "Shopping",
  hidden: "Hidden gems",
  photography: "Photography",
  wellness: "Wellness",
  culture: "Culture",
} as const;

export interface Badge {
  label: string;
  accent: Accent;
}

/**
 * The chips shown above the itinerary. Only what we actually read out of the
 * traveller's own words — nothing invented, so the itinerary never claims to
 * know more than it does.
 */
export function tripBadges(prefs: Preferences | null): Badge[] {
  if (!prefs) {
    return [{ label: "Marrakech, curated", accent: "terracotta" }];
  }

  const badges: Badge[] = [];
  const accents: Accent[] = ["terracotta", "majorelle", "saffron"];
  const push = (label: string) =>
    badges.push({ label, accent: accents[badges.length % accents.length] });

  if (prefs.days) push(prefs.days === 1 ? "1 day" : `${prefs.days} days`);
  if (prefs.traveler) push(TRAVELER_LABEL[prefs.traveler]);
  if (prefs.pace) push(`${PACE_LABEL[prefs.pace]} pace`);
  if (prefs.budget) push(BUDGET_LABEL[prefs.budget]);
  if (prefs.base) push(prefs.base.name);

  for (const interest of prefs.interests.slice(0, 3)) {
    push(INTEREST_LABEL[interest]);
  }

  if (badges.length === 0) {
    push("Marrakech, curated");
  }

  return badges;
}

export { INTEREST_LABEL };
