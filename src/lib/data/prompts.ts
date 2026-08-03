/**
 * Starter texts for the free-text box. They double as documentation of what
 * the analyser can pick up: who you are, how long, budget, pace, interests,
 * access needs and where you're staying.
 */
export const EXAMPLE_PROMPTS = [
  {
    label: "Couple, 3 days",
    text: "We're a couple staying in the medina for 3 days. We love history and food, want a relaxed pace, and would rather skip the nightlife.",
  },
  {
    label: "Family, step-free",
    text: "Travelling with two young kids and a stroller for a long weekend. We need step-free places, less walking, and somewhere they won't get bored. Based in Guéliz.",
  },
  {
    label: "Solo, hidden gems",
    text: "Solo trip, five days, tight budget. I want hidden gems and local life away from the crowds — photography, artisan workshops, no shopping malls.",
  },
  {
    label: "Friends, packed",
    text: "Four friends, two nights, we want to see everything. Rooftops, nightlife, great food, and we don't mind splurging.",
  },
] as const;

export const INPUT_PLACEHOLDER =
  "Tell me about your trip — who's coming, how long you're staying, what you love, anything I should plan around…";
