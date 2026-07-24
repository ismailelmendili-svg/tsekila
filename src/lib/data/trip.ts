import type { Day, Slot, StopDetail } from "@/lib/types";

export const ROOT_DETAIL = {
  title: "Your Marrakech Journey",
  kind: "Overview",
  description:
    "Three unhurried days woven around your loves — the medina's pulse, Majorelle blues, and rooftop sunsets. Three branches, nine hand-picked stops, room to wander.",
};

export const DAYS: Day[] = [
  {
    id: "a",
    dayNumber: 1,
    label: "Medina & Souks",
    meta: "3 stops",
    accent: "terracotta",
    description:
      "The walled old city — a maze of colour, spice and craft. Start loud at the great square, then lose yourself in the covered souks.",
    slotIds: ["a1", "a2", "a3"],
  },
  {
    id: "b",
    dayNumber: 2,
    label: "Gardens & Palaces",
    meta: "3 stops",
    accent: "majorelle",
    description:
      "A calmer day of cobalt gardens and carved courtyards, where Marrakech shows its refined, shaded side.",
    slotIds: ["b1", "b2", "b3"],
  },
  {
    id: "c",
    dayNumber: 3,
    label: "Food & Rooftops",
    meta: "3 stops",
    accent: "saffron",
    description:
      "Taste your way through the city and end above the rooftops as the call to prayer drifts over the medina.",
    slotIds: ["c1", "c2", "c3"],
  },
];

// Every stop that can ever appear in a slot — defaults plus swap alternates.
export const STOPS: Record<string, StopDetail> = {
  // Day A — Medina & Souks (terracotta)
  a1: {
    id: "a1",
    title: "Jemaa el-Fnaa",
    kind: "Landmark · Medina",
    description:
      "The beating heart of Marrakech. Storytellers, snake charmers and food stalls take over as the sun drops — go at dusk for the full spectacle.",
    hours: "Open 24h · liveliest after sunset",
    visit: "1.5 hrs",
    lat: 31.6258,
    lng: -7.9891,
    gradient: "linear-gradient(135deg,#c4622d,#7a2e12)",
  },
  a1_alt1: {
    id: "a1_alt1",
    title: "Koutoubia Mosque & Gardens",
    kind: "Landmark · Medina",
    description:
      "Marrakech's tallest minaret, visible for miles, ringed by quiet gardens and rose beds — a calmer counterpoint to the square nearby.",
    hours: "Gardens 8am–8pm · mosque exterior only",
    visit: "45 min",
    lat: 31.6238,
    lng: -7.9936,
    gradient: "linear-gradient(135deg,#a8401c,#5e2a16)",
  },
  a1_alt2: {
    id: "a1_alt2",
    title: "The Mellah",
    kind: "Quarter · Medina",
    description:
      "The old Jewish quarter, its lanes narrower and quieter than the souks — spice merchants, a historic synagogue, and fewer crowds.",
    hours: "Best explored 9am–5pm",
    visit: "1 hr",
    lat: 31.6197,
    lng: -7.9822,
    gradient: "linear-gradient(135deg,#c4622d,#a8401c)",
  },
  a2: {
    id: "a2",
    title: "Souk Semmarine",
    kind: "Market · Medina",
    description:
      "The main artery of the souks, lined with lanterns, leather and textiles. Haggle gently, sip mint tea, and follow the light through the reed roofs.",
    hours: "9am–8pm · closed Fri midday",
    visit: "1 hr",
    lat: 31.63,
    lng: -7.9884,
    gradient: "linear-gradient(135deg,#c4622d,#a8401c)",
  },
  a2_alt1: {
    id: "a2_alt1",
    title: "Souk des Teinturiers",
    kind: "Market · Medina",
    description:
      "The dyers' souk — skeins of wool hung to dry in every colour above narrow alleys thick with the smell of natural pigment.",
    hours: "9am–7pm daily",
    visit: "45 min",
    lat: 31.6294,
    lng: -7.9895,
    gradient: "linear-gradient(135deg,#a8401c,#7a2e12)",
  },
  a2_alt2: {
    id: "a2_alt2",
    title: "Rahba Kedima",
    kind: "Market · Medina",
    description:
      "The old spice square — apothecary stalls piled with saffron, argan oil and amber, ringed by a handful of quiet rooftop cafés.",
    hours: "9am–7pm daily",
    visit: "40 min",
    lat: 31.6274,
    lng: -7.9877,
    gradient: "linear-gradient(135deg,#c4622d,#5e2a16)",
  },
  a3: {
    id: "a3",
    title: "Ben Youssef Madrasa",
    kind: "Heritage · Medina",
    description:
      "A 14th-century Quranic school and one of the finest examples of Moorish zellige, carved cedar and stucco in Morocco. Quiet, dazzling, essential.",
    hours: "9am–6pm daily",
    visit: "45 min",
    lat: 31.6322,
    lng: -7.9865,
    gradient: "linear-gradient(135deg,#a8401c,#5e2a16)",
  },
  a3_alt1: {
    id: "a3_alt1",
    title: "Musée de Marrakech",
    kind: "Museum · Medina",
    description:
      "A restored riad palace turned museum, centred on a vast atrium chandelier — modern and traditional Moroccan art under one carved-plaster roof.",
    hours: "9am–6:30pm daily",
    visit: "1 hr",
    lat: 31.6314,
    lng: -7.9868,
    gradient: "linear-gradient(135deg,#7a2e12,#5e2a16)",
  },
  a3_alt2: {
    id: "a3_alt2",
    title: "Dar El Bacha",
    kind: "Palace · Medina",
    description:
      "A pasha's former residence, now a museum of confluences — carved cedar ceilings, a citrus courtyard, and rotating exhibitions.",
    hours: "9:30am–6pm · closed Tue",
    visit: "1 hr",
    lat: 31.6323,
    lng: -7.9909,
    gradient: "linear-gradient(135deg,#a8401c,#7a2e12)",
  },

  // Day B — Gardens & Palaces (majorelle)
  b1: {
    id: "b1",
    title: "Jardin Majorelle",
    kind: "Garden · Guéliz",
    description:
      "Yves Saint Laurent's electric-blue garden of cacti, bamboo and lily ponds. Go early to beat the crowds and pair it with the Berber Museum.",
    hours: "8am–6pm · timed entry",
    visit: "1 hr",
    lat: 31.6417,
    lng: -8.0033,
    gradient: "linear-gradient(135deg,#2f63b8,#1f4e9c)",
  },
  b1_alt1: {
    id: "b1_alt1",
    title: "Menara Gardens",
    kind: "Garden · Menara",
    description:
      "Olive groves around a still 12th-century reflecting pool, the Atlas Mountains as backdrop — vast, calm, and free to walk.",
    hours: "8am–6:30pm daily",
    visit: "1 hr",
    lat: 31.6132,
    lng: -8.0209,
    gradient: "linear-gradient(135deg,#1f4e9c,#163a75)",
  },
  b1_alt2: {
    id: "b1_alt2",
    title: "Arsat Moulay Abdeslam",
    kind: "Garden · Guéliz",
    description:
      "A shaded public park turned digital-free cyber garden, its palms and fountains a quiet rest stop between the medina and Guéliz.",
    hours: "8am–8pm daily",
    visit: "40 min",
    lat: 31.6265,
    lng: -7.9944,
    gradient: "linear-gradient(135deg,#2f63b8,#0f6e5e)",
  },
  b2: {
    id: "b2",
    title: "Bahia Palace",
    kind: "Palace · Medina",
    description:
      "A 19th-century palace built to be the finest of its time — painted ceilings, tiled courtyards and orange-tree gardens. Beauty meant to dazzle.",
    hours: "9am–5pm daily",
    visit: "1 hr",
    lat: 31.6216,
    lng: -7.9829,
    gradient: "linear-gradient(135deg,#1f4e9c,#163a75)",
  },
  b2_alt1: {
    id: "b2_alt1",
    title: "El Badi Palace",
    kind: "Ruins · Medina",
    description:
      "The bones of a 16th-century palace of gold and marble, long since stripped — now storks nest on the ramparts above sunken orange orchards.",
    hours: "9am–5pm daily",
    visit: "1 hr",
    lat: 31.6178,
    lng: -7.9821,
    gradient: "linear-gradient(135deg,#2f63b8,#1f4e9c)",
  },
  b2_alt2: {
    id: "b2_alt2",
    title: "Dar Si Said Museum",
    kind: "Museum · Medina",
    description:
      "A smaller cousin of Bahia Palace, its rooms devoted to Moroccan woodwork, jewellery and Berber crafts around a carved cedar courtyard.",
    hours: "9am–4:30pm · closed Tue",
    visit: "50 min",
    lat: 31.6259,
    lng: -7.9834,
    gradient: "linear-gradient(135deg,#1f4e9c,#0f6e5e)",
  },
  b3: {
    id: "b3",
    title: "Le Jardin Secret",
    kind: "Garden · Medina",
    description:
      "A restored Islamic garden hidden behind medina walls, with an exotic and an Islamic courtyard, plus a tower view over the rooftops.",
    hours: "9:30am–6pm daily",
    visit: "40 min",
    lat: 31.6306,
    lng: -7.9877,
    gradient: "linear-gradient(135deg,#2f63b8,#0f6e5e)",
  },
  b3_alt1: {
    id: "b3_alt1",
    title: "Maison de la Photographie",
    kind: "Museum · Medina",
    description:
      "Three rooftop floors of century-old Moroccan photography, ending at a mint-tea terrace looking straight across the medina's roofline.",
    hours: "9:30am–7pm daily",
    visit: "45 min",
    lat: 31.6326,
    lng: -7.9862,
    gradient: "linear-gradient(135deg,#2f63b8,#1f4e9c)",
  },
  b3_alt2: {
    id: "b3_alt2",
    title: "Almoravid Koubba",
    kind: "Heritage · Medina",
    description:
      "The oldest surviving monument in Marrakech — a single 11th-century domed pavilion, and the template for every arch and motif that followed it.",
    hours: "9am–6pm daily",
    visit: "25 min",
    lat: 31.6306,
    lng: -7.9876,
    gradient: "linear-gradient(135deg,#1f4e9c,#5e2a16)",
  },

  // Day C — Food & Rooftops (saffron)
  c1: {
    id: "c1",
    title: "Nomad Rooftop",
    kind: "Dining · Medina",
    description:
      "Modern Moroccan plates on a breezy terrace above the spice square. Come for late lunch or golden-hour drinks over the rooftops.",
    hours: "12pm–11pm",
    visit: "1.5 hrs",
    lat: 31.6292,
    lng: -7.9866,
    gradient: "linear-gradient(135deg,#c6841a,#a9660b)",
  },
  c1_alt1: {
    id: "c1_alt1",
    title: "Café des Épices",
    kind: "Dining · Medina",
    description:
      "A no-frills terrace right over the spice square — mint tea, tagines, and one of the best-value rooftop views in the medina.",
    hours: "9am–9pm daily",
    visit: "1 hr",
    lat: 31.6274,
    lng: -7.9878,
    gradient: "linear-gradient(135deg,#a9660b,#7a4a08)",
  },
  c1_alt2: {
    id: "c1_alt2",
    title: "Kosybar",
    kind: "Dining · Medina",
    description:
      "A jazz-lounge rooftop over the Mellah with palace and stork views — best for sundowners rather than a full sit-down meal.",
    hours: "12pm–1am",
    visit: "1.5 hrs",
    lat: 31.6198,
    lng: -7.982,
    gradient: "linear-gradient(135deg,#c6841a,#a9660b)",
  },
  c2: {
    id: "c2",
    title: "Amal Cooking Class",
    kind: "Experience · Guéliz",
    description:
      "A hands-on tagine class at a non-profit empowering local women. You cook, you feast, and lunch is well earned. Booking essential.",
    hours: "10am–2pm · book ahead",
    visit: "3 hrs",
    lat: 31.6446,
    lng: -8.0157,
    gradient: "linear-gradient(135deg,#a9660b,#7a4a08)",
  },
  c2_alt1: {
    id: "c2_alt1",
    title: "La Maison Arabe Workshop",
    kind: "Experience · Guéliz",
    description:
      "A more polished cooking studio inside a legendary riad-hotel, walking you through three courses with a pro chef.",
    hours: "By reservation, half-day",
    visit: "3 hrs",
    lat: 31.6349,
    lng: -7.9975,
    gradient: "linear-gradient(135deg,#c6841a,#7a4a08)",
  },
  c2_alt2: {
    id: "c2_alt2",
    title: "Riad Souk Cooking Class",
    kind: "Experience · Medina",
    description:
      "Shop the souk market with your host first, then cook what you bought over charcoal in a medina riad kitchen.",
    hours: "Morning sessions, book ahead",
    visit: "2.5 hrs",
    lat: 31.6288,
    lng: -7.9857,
    gradient: "linear-gradient(135deg,#a9660b,#c6841a)",
  },
  c3: {
    id: "c3",
    title: "Mint Tea & Henna",
    kind: "Ritual · Medina",
    description:
      "Wind down with sweet mint tea and a henna artist in a tucked-away riad courtyard — a gentle, local close to the day.",
    hours: "Afternoons",
    visit: "45 min",
    lat: 31.6272,
    lng: -7.9858,
    gradient: "linear-gradient(135deg,#c6841a,#0f6e5e)",
  },
  c3_alt1: {
    id: "c3_alt1",
    title: "Hammam Ritual",
    kind: "Ritual · Medina",
    description:
      "A traditional black-soap scrub and steam in a tiled hammam — the classic way locals unwind after a day on their feet.",
    hours: "Afternoons · book ahead",
    visit: "1 hr",
    lat: 31.6255,
    lng: -7.987,
    gradient: "linear-gradient(135deg,#a9660b,#0f6e5e)",
  },
  c3_alt2: {
    id: "c3_alt2",
    title: "Gnaoua Evening",
    kind: "Ritual · Medina",
    description:
      "Trance-like Gnaoua rhythms and mint tea in a candlelit riad courtyard — a soulful, low-key end to the day.",
    hours: "Evenings",
    visit: "1 hr",
    lat: 31.627,
    lng: -7.9865,
    gradient: "linear-gradient(135deg,#c6841a,#7a4a08)",
  },
};

export const SLOTS: Slot[] = [
  { slotId: "a1", dayId: "a", currentStopId: "a1", alternateStopIds: ["a1_alt1", "a1_alt2"] },
  { slotId: "a2", dayId: "a", currentStopId: "a2", alternateStopIds: ["a2_alt1", "a2_alt2"] },
  { slotId: "a3", dayId: "a", currentStopId: "a3", alternateStopIds: ["a3_alt1", "a3_alt2"] },
  { slotId: "b1", dayId: "b", currentStopId: "b1", alternateStopIds: ["b1_alt1", "b1_alt2"] },
  { slotId: "b2", dayId: "b", currentStopId: "b2", alternateStopIds: ["b2_alt1", "b2_alt2"] },
  { slotId: "b3", dayId: "b", currentStopId: "b3", alternateStopIds: ["b3_alt1", "b3_alt2"] },
  { slotId: "c1", dayId: "c", currentStopId: "c1", alternateStopIds: ["c1_alt1", "c1_alt2"] },
  { slotId: "c2", dayId: "c", currentStopId: "c2", alternateStopIds: ["c2_alt1", "c2_alt2"] },
  { slotId: "c3", dayId: "c", currentStopId: "c3", alternateStopIds: ["c3_alt1", "c3_alt2"] },
];

export const DAY_BY_ID: Record<string, Day> = Object.fromEntries(
  DAYS.map((d) => [d.id, d]),
);
