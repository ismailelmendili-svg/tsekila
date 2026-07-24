import type { Answers } from "@/lib/types";

export function tripBadges(answers: Answers) {
  const duration = (answers.duration as string) || "3 days";
  const pace = (answers.pace as string) || "Relaxed";
  const traveler = (answers.traveler as string) || "Couple";
  const budget = (answers.budget as string) || "Comfortable";

  return [
    { label: duration, accent: "terracotta" as const },
    { label: `${pace} pace`, accent: "majorelle" as const },
    { label: `${traveler} · ${budget}`, accent: "saffron" as const },
  ];
}
