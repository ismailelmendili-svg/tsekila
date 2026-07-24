import type { Question } from "@/lib/types";

export const QUESTIONS: Question[] = [
  {
    key: "traveler",
    type: "single",
    q: "Marhaba! I'm Yasmin, your Marrakech guide. First — who's exploring the Red City?",
    options: ["Solo", "Couple", "Family", "Friends"],
  },
  {
    key: "interests",
    type: "multi",
    q: "Lovely choice. What pulls you in most? Pick all that spark joy.",
    options: [
      "History",
      "Food",
      "Art & Crafts",
      "Nature",
      "Nightlife",
      "Shopping",
      "Hidden Gems",
    ],
  },
  {
    key: "budget",
    type: "single",
    q: "How are we spending? No judgment either way.",
    options: ["Easy on the wallet", "Comfortable", "Treat yourself"],
  },
  {
    key: "duration",
    type: "single",
    q: "And how long is your stay with us?",
    options: ["2 days", "3 days", "5 days", "A full week"],
  },
  {
    key: "pace",
    type: "single",
    q: "What rhythm suits you — slow mornings, or see it all?",
    options: ["Relaxed", "Balanced", "Packed"],
  },
  {
    key: "access",
    type: "multi",
    q: "Last one, I promise. Anything I should plan around?",
    options: ["All good", "Step-free routes", "Less walking", "Dietary needs"],
  },
];
