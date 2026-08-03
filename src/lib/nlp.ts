import { NEIGHBOURHOODS } from "@/lib/data/places";
import type {
  AccessNeed,
  Budget,
  Interest,
  Pace,
  Preferences,
  Signal,
  Traveler,
} from "@/lib/types";

/**
 * Turns whatever the traveller typed into the closed preference vocabulary the
 * recommender scores against.
 *
 * This is a deterministic lexicon matcher rather than a model call: it runs
 * instantly, offline, and costs nothing, which matters when it sits in front of
 * every session. The contract is a plain `string -> Preferences` function, so
 * swapping in an LLM extraction later is a drop-in replacement — everything
 * downstream only ever sees `Preferences`.
 *
 * Marrakech's visitors write in English and French roughly interchangeably, so
 * both vocabularies are matched.
 */

interface Rule<T> {
  value: T;
  label: string;
  terms: string[];
}

// `terms` are matched on word boundaries, longest first, case-insensitively.
// Accents are stripped before matching, so "musée" is caught by "musee".

const INTERESTS: Rule<Interest>[] = [
  {
    value: "history",
    label: "History",
    terms: [
      "history", "historic", "historical", "heritage", "monument", "monuments",
      "museum", "museums", "palace", "palaces", "ruins", "medieval", "ancient",
      "architecture", "madrasa", "medersa", "histoire", "patrimoine", "musee",
      "musees", "palais", "ruines", "ancien",
    ],
  },
  {
    value: "food",
    label: "Food",
    terms: [
      "food", "foodie", "eat", "eating", "cuisine", "culinary", "restaurant",
      "restaurants", "tagine", "tajine", "couscous", "street food", "dining",
      "dinner", "lunch", "taste", "tasting", "cooking", "cook", "cooking class",
      "gastronomy", "mint tea", "pastilla", "manger", "gastronomie",
      "gastronomique", "resto", "degustation",
    ],
  },
  {
    value: "crafts",
    label: "Art & crafts",
    terms: [
      "craft", "crafts", "artisan", "artisans", "artisanal", "pottery",
      "ceramics", "leather", "zellige", "workshop", "workshops", "handmade",
      "art", "arts", "gallery", "galleries", "design", "artisanat", "poterie",
      "cuir", "ceramique", "atelier", "galerie",
    ],
  },
  {
    value: "nature",
    label: "Nature",
    terms: [
      "nature", "garden", "gardens", "park", "parks", "green", "outdoors",
      "outdoor", "palm", "palms", "oasis", "mountain", "mountains", "atlas",
      "desert", "hiking", "hike", "jardin", "jardins", "parc", "montagne",
      "montagnes", "verdure", "plein air",
    ],
  },
  {
    value: "nightlife",
    label: "Nightlife",
    terms: [
      "nightlife", "night out", "bar", "bars", "club", "clubs", "clubbing",
      "party", "partying", "cocktail", "cocktails", "drink", "drinks",
      "live music", "dj", "late night", "soiree", "soirees", "boite", "sortir",
      "fete", "faire la fete",
    ],
  },
  {
    value: "shopping",
    label: "Shopping",
    terms: [
      "shopping", "shop", "shops", "souk", "souks", "market", "markets",
      "bazaar", "haggle", "haggling", "bargain", "bargaining", "buy", "buying",
      "souvenir", "souvenirs", "rugs", "carpets", "lanterns", "marche",
      "marches", "acheter", "achats", "tapis",
    ],
  },
  {
    value: "hidden",
    label: "Hidden gems",
    terms: [
      "hidden", "hidden gem", "hidden gems", "off the beaten", "offbeat",
      "off-the-beaten-path", "local", "locals", "like a local", "authentic",
      "authentically", "non-touristy", "not touristy", "less touristy",
      "secret", "undiscovered", "under the radar", "real marrakech",
      "insolite", "authentique", "hors des sentiers", "typique",
    ],
  },
  {
    value: "photography",
    label: "Photography",
    terms: [
      "photo", "photos", "photography", "photograph", "photographer",
      "instagram", "instagrammable", "photogenic", "shots", "camera",
      "photographie", "photographier", "photogenique",
    ],
  },
  {
    value: "wellness",
    label: "Wellness",
    terms: [
      "spa", "spas", "hammam", "hammams", "massage", "massages", "relax",
      "relaxing", "unwind", "wellness", "peaceful", "serene", "yoga",
      "detente", "bien-etre", "se detendre", "calme", "paisible",
    ],
  },
  {
    value: "culture",
    label: "Culture",
    terms: [
      "culture", "cultural", "music", "gnaoua", "gnawa", "traditional",
      "tradition", "traditions", "storytelling", "ritual", "rituals",
      "mosque", "mosques", "berber", "amazigh", "folklore", "culturel",
      "traditionnel", "musique", "mosquee",
    ],
  },
];

const TRAVELERS: Rule<Traveler>[] = [
  {
    value: "solo",
    label: "Solo",
    terms: ["solo", "alone", "by myself", "on my own", "just me", "myself", "seul", "seule"],
  },
  {
    value: "couple",
    label: "Couple",
    terms: [
      "couple", "my wife", "my husband", "my partner", "girlfriend", "boyfriend",
      "honeymoon", "romantic", "romance", "anniversary", "the two of us",
      "my gf", "my bf", "en couple", "romantique", "lune de miel", "ma femme",
      "mon mari", "mon copain", "ma copine",
    ],
  },
  {
    value: "family",
    label: "Family",
    terms: [
      "family", "kids", "children", "kid", "child", "toddler", "toddlers",
      "baby", "babies", "my son", "my daughter", "my parents", "grandma",
      "grandparents", "famille", "enfants", "enfant", "en famille", "bebe",
    ],
  },
  {
    value: "friends",
    label: "Friends",
    terms: [
      "friends", "mates", "buddies", "group of", "with the girls",
      "with the boys", "bachelor", "bachelorette", "stag", "hen party",
      "amis", "copains", "groupe", "entre amis",
    ],
  },
];

const BUDGETS: Rule<Budget>[] = [
  {
    value: "low",
    label: "Easy on the wallet",
    terms: [
      "budget", "cheap", "cheaply", "affordable", "low cost", "low-cost",
      "backpack", "backpacking", "backpacker", "save money", "inexpensive",
      "tight budget", "on a shoestring", "economique", "pas cher", "petit budget",
      "abordable",
    ],
  },
  {
    value: "mid",
    label: "Comfortable",
    terms: [
      "mid-range", "midrange", "mid range", "comfortable", "comfort",
      "reasonable", "moderate", "nothing fancy", "confortable", "moyen",
      "raisonnable",
    ],
  },
  {
    value: "high",
    label: "Treat yourself",
    terms: [
      "luxury", "luxurious", "splurge", "splurging", "upscale", "high-end",
      "five star", "5 star", "5-star", "fancy", "treat ourselves",
      "treat myself", "premium", "money is no object", "luxe", "haut de gamme",
      "raffine",
    ],
  },
];

const PACES: Rule<Pace>[] = [
  {
    value: "relaxed",
    label: "Relaxed pace",
    terms: [
      "relaxed", "slow", "slowly", "chill", "chilled", "easy going", "easygoing",
      "laid back", "laid-back", "leisurely", "take it easy", "unhurried",
      "slow mornings", "no rush", "not rushed", "lazy", "tranquille",
      "detendu", "sans se presser", "peinard",
    ],
  },
  {
    value: "balanced",
    label: "Balanced pace",
    terms: [
      "balanced", "a mix", "mix of", "a bit of everything", "moderate pace",
      "equilibre", "un peu de tout",
    ],
  },
  {
    value: "packed",
    label: "Packed pace",
    terms: [
      "packed", "busy", "see everything", "as much as possible", "jam-packed",
      "action packed", "intense", "fast paced", "fast-paced", "maximise",
      "maximize", "cram", "charge", "voir un maximum", "intensif",
    ],
  },
];

const ACCESS: Rule<AccessNeed>[] = [
  {
    value: "step-free",
    label: "Step-free routes",
    terms: [
      "wheelchair", "wheelchairs", "step-free", "step free", "stroller",
      "pushchair", "pram", "accessible", "accessibility", "mobility",
      "walking stick", "cane", "crutches", "fauteuil roulant", "poussette",
      "accessibilite", "mobilite reduite",
    ],
  },
  {
    value: "less-walking",
    label: "Less walking",
    terms: [
      "less walking", "not much walking", "limited walking", "cannot walk far",
      "can't walk far", "cant walk far", "bad knee", "bad knees", "bad back",
      "bad hip", "sore feet", "tire easily", "tires easily", "get tired",
      "elderly", "peu de marche", "marcher peu", "fatigue vite",
    ],
  },
  {
    value: "dietary",
    label: "Dietary needs",
    terms: [
      "vegetarian", "vegetarians", "vegan", "halal", "kosher", "gluten",
      "gluten-free", "allergy", "allergies", "allergic", "lactose", "nut free",
      "vegetarien", "vegetalien", "sans gluten", "allergique",
    ],
  },
  {
    value: "quiet",
    label: "Avoid crowds",
    terms: [
      "crowds", "crowded", "overwhelming", "overwhelmed", "too busy",
      "anxiety", "anxious", "claustrophobic", "quiet places", "foule",
      "trop de monde", "bousculade",
    ],
  },
];

// Words that flip the meaning of a term appearing just after them.
const NEGATION =
  /\b(?:no|not|non|never|without|avoid|avoiding|skip|skipping|hate|hates|hated|dislike|dislikes|don'?t|doesn'?t|didn'?t|rather not|less of|zero|pas de|pas d|sans|eviter|aucun|aucune|surtout pas)\b[\w\s'-]{0,16}$/i;

// "we don't mind splurging" is an endorsement, not a refusal. These phrases
// swallow the negator that precedes them, so the term still counts.
const NEGATION_CANCEL =
  /\b(?:don'?t mind|do not mind|wouldn'?t mind|would not mind|no objection to|nothing against)\b[\w\s'-]{0,16}$/i;

const WORD_NUMBERS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10,
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5,
  sept: 7, huit: 8, neuf: 9, dix: 10,
};

/** Lowercase and strip diacritics so "musée" and "musee" match the same term. */
function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function escapeRegExp(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface Hit {
  index: number;
  length: number;
  negated: boolean;
}

/** Every occurrence of `term` as a whole word, flagged if it sits under a negation. */
function findTerm(haystack: string, term: string): Hit[] {
  const pattern = new RegExp(`(?<![\\p{L}\\d])${escapeRegExp(term)}(?![\\p{L}\\d])`, "giu");
  const hits: Hit[] = [];
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(haystack)) !== null) {
    const before = haystack.slice(Math.max(0, match.index - 40), match.index);
    hits.push({
      index: match.index,
      length: match[0].length,
      negated: NEGATION.test(before) && !NEGATION_CANCEL.test(before),
    });
    // Zero-length safety: lookarounds can't match empty, but guard anyway.
    if (match.index === pattern.lastIndex) pattern.lastIndex += 1;
  }

  return hits;
}

/** A readable slice of the original text around a hit, for the "we heard" chips. */
function excerptAround(original: string, index: number, length: number): string {
  const start = Math.max(0, index - 18);
  const end = Math.min(original.length, index + length + 18);
  const slice = original.slice(start, end).trim();
  return `${start > 0 ? "…" : ""}${slice}${end < original.length ? "…" : ""}`;
}

interface RuleMatch<T> {
  value: T;
  label: string;
  excerpt: string;
  negated: boolean;
  /** Longer terms are stronger evidence than short ones. */
  weight: number;
}

/**
 * Runs a rule set over the text. Longer terms win, so "hidden gems" is
 * preferred over the bare "hidden" it contains.
 */
function matchRules<T>(rules: Rule<T>[], text: string, original: string): RuleMatch<T>[] {
  const matches: RuleMatch<T>[] = [];

  for (const rule of rules) {
    const terms = [...rule.terms].sort((a, b) => b.length - a.length);
    // Character positions already claimed by a longer term in this rule.
    const claimed: [number, number][] = [];

    for (const term of terms) {
      for (const hit of findTerm(text, term)) {
        const end = hit.index + hit.length;
        const overlaps = claimed.some(([s, e]) => hit.index < e && end > s);
        if (overlaps) continue;
        claimed.push([hit.index, end]);
        matches.push({
          value: rule.value,
          label: rule.label,
          excerpt: excerptAround(original, hit.index, hit.length),
          negated: hit.negated,
          weight: term.split(/\s+/).length + term.length / 20,
        });
      }
    }
  }

  return matches;
}

/** The single best (heaviest, non-negated) value from a rule set. */
function bestMatch<T>(matches: RuleMatch<T>[]): RuleMatch<T> | null {
  const totals = new Map<T, { weight: number; match: RuleMatch<T> }>();

  for (const m of matches) {
    if (m.negated) continue;
    const current = totals.get(m.value);
    if (current) current.weight += m.weight;
    else totals.set(m.value, { weight: m.weight, match: m });
  }

  let best: { weight: number; match: RuleMatch<T> } | null = null;
  for (const entry of totals.values()) {
    if (!best || entry.weight > best.weight) best = entry;
  }

  return best?.match ?? null;
}

/** "3 days", "a long weekend", "48 hours", "une semaine". */
function extractDays(text: string): { days: number; excerpt: string } | null {
  const numeric = text.match(
    /(\d+)\s*(?:-|\s)?\s*(days?|nights?|jours?|nuits?|semaines?|weeks?)/i,
  );
  if (numeric) {
    const value = parseInt(numeric[1], 10);
    const unit = numeric[2].toLowerCase();
    const days = unit.startsWith("week") || unit.startsWith("semaine") ? value * 7 : value;
    if (days >= 1 && days <= 60) {
      return { days, excerpt: numeric[0].trim() };
    }
  }

  const worded = text.match(
    /\b(one|two|three|four|five|six|seven|eight|nine|ten|un|une|deux|trois|quatre|cinq|sept|huit|neuf|dix)\s+(days?|nights?|jours?|nuits?|weeks?|semaines?)/i,
  );
  if (worded) {
    const value = WORD_NUMBERS[worded[1].toLowerCase()];
    const unit = worded[2].toLowerCase();
    if (value) {
      const days = unit.startsWith("week") || unit.startsWith("semaine") ? value * 7 : value;
      return { days, excerpt: worded[0].trim() };
    }
  }

  const hours = text.match(/(\d+)\s*(?:h\b|hours?|heures?)/i);
  if (hours) {
    const value = parseInt(hours[1], 10);
    if (value >= 24 && value <= 336) {
      return { days: Math.round(value / 24), excerpt: hours[0].trim() };
    }
  }

  const week = text.match(/\b(?:a|one)\s+week\b|\bune\s+semaine\b/i);
  if (week) return { days: 7, excerpt: week[0].trim() };

  const longWeekend = text.match(/\blong\s+weekend\b|\bgrand\s+week-?end\b/i);
  if (longWeekend) return { days: 4, excerpt: longWeekend[0].trim() };

  const weekend = text.match(/\bweek-?end\b/i);
  if (weekend) return { days: 3, excerpt: weekend[0].trim() };

  return null;
}

// Neighbourhood names as they might actually be written.
const BASE_TERMS: Record<string, string[]> = {
  medina: ["medina", "old town", "old city", "medina walls", "jemaa", "jemaa el-fnaa", "jamaa"],
  gueliz: ["gueliz", "gueliz district", "ville nouvelle", "new town"],
  hivernage: ["hivernage"],
  palmeraie: ["palmeraie", "palm grove"],
  kasbah: ["kasbah", "casbah"],
  mellah: ["mellah", "jewish quarter"],
  agdal: ["agdal"],
  "sidi-ghanem": ["sidi ghanem"],
};

const STAY_VERB =
  /\b(?:stay(?:ing)?|staying at|based|we'?re in|i'?m in|hotel|riad|airbnb|lodging|sleeping|accommodation|loge|on loge|on reste|notre riad|mon hotel)\b/i;

/** Which neighbourhood the traveller is based in, if they said. */
function extractBase(text: string, original: string) {
  let fallback: { id: string; index: number; length: number } | null = null;

  for (const [id, terms] of Object.entries(BASE_TERMS)) {
    for (const term of terms) {
      for (const hit of findTerm(text, term)) {
        const before = text.slice(Math.max(0, hit.index - 60), hit.index);
        if (STAY_VERB.test(before)) {
          const place = NEIGHBOURHOODS.find((n) => n.id === id)!;
          return { place, excerpt: excerptAround(original, hit.index, hit.length) };
        }
        // Remember the first bare mention as a weaker signal.
        if (!fallback || hit.index < fallback.index) {
          fallback = { id, index: hit.index, length: hit.length };
        }
      }
    }
  }

  if (fallback) {
    const place = NEIGHBOURHOODS.find((n) => n.id === fallback!.id)!;
    return {
      place,
      excerpt: excerptAround(original, fallback.index, fallback.length),
    };
  }

  return null;
}

/**
 * The main entry point: free text in, structured preferences out.
 * Always returns a usable object — an empty or unrecognised input simply
 * yields empty fields, and the recommender falls back to its defaults.
 */
export function analysePreferences(raw: string): Preferences {
  const original = raw.trim();
  const text = normalise(original);
  const signals: Signal[] = [];

  // --- interests (multi-valued, negation-aware) ---
  const interestMatches = matchRules(INTERESTS, text, original);
  const interests: Interest[] = [];
  const avoided: Interest[] = [];

  for (const m of interestMatches) {
    const bucket = m.negated ? avoided : interests;
    if (!bucket.includes(m.value)) {
      bucket.push(m.value);
      signals.push({
        field: m.negated ? "avoid" : "interest",
        label: m.negated ? `No ${m.label.toLowerCase()}` : m.label,
        excerpt: m.excerpt,
      });
    }
  }

  // A thing can't be both wanted and avoided — an explicit "no" wins.
  const wantedInterests = interests.filter((i) => !avoided.includes(i));

  // --- single-valued fields ---
  const traveler = bestMatch(matchRules(TRAVELERS, text, original));
  if (traveler) {
    signals.push({ field: "traveler", label: traveler.label, excerpt: traveler.excerpt });
  }

  const budget = bestMatch(matchRules(BUDGETS, text, original));
  if (budget) {
    signals.push({ field: "budget", label: budget.label, excerpt: budget.excerpt });
  }

  const pace = bestMatch(matchRules(PACES, text, original));
  if (pace) {
    signals.push({ field: "pace", label: pace.label, excerpt: pace.excerpt });
  }

  // --- access needs (multi-valued) ---
  // Negation is deliberately ignored here: these needs are almost always
  // phrased negatively ("no crowds", "can't walk far", "not much walking"),
  // so a leading "no" asserts the need rather than cancelling it.
  const access: AccessNeed[] = [];
  for (const m of matchRules(ACCESS, text, original)) {
    if (access.includes(m.value)) continue;
    access.push(m.value);
    signals.push({ field: "access", label: m.label, excerpt: m.excerpt });
  }

  // --- duration ---
  const duration = extractDays(text);
  if (duration) {
    signals.push({
      field: "days",
      label: duration.days === 1 ? "1 day" : `${duration.days} days`,
      excerpt: duration.excerpt,
    });
  }

  // --- where they're based ---
  const base = extractBase(text, original);
  if (base) {
    signals.push({ field: "base", label: `Based in ${base.place.name}`, excerpt: base.excerpt });
  }

  return {
    raw: original,
    interests: wantedInterests,
    avoided,
    traveler: traveler?.value ?? null,
    budget: budget?.value ?? null,
    pace: pace?.value ?? null,
    days: duration?.days ?? null,
    access,
    base: base?.place ?? null,
    signals,
  };
}

/** How much we actually understood — drives the "tell me more" nudge. */
export function preferenceConfidence(prefs: Preferences): "none" | "low" | "good" {
  const count = prefs.signals.length;
  if (count === 0) return "none";
  if (count < 3) return "low";
  return "good";
}
