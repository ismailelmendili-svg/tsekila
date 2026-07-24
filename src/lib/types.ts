export type Accent = "terracotta" | "majorelle" | "saffron";

export type QuestionKey =
  | "traveler"
  | "interests"
  | "budget"
  | "duration"
  | "pace"
  | "access";

export interface Question {
  key: QuestionKey;
  type: "single" | "multi";
  q: string;
  options: string[];
}

export interface StopDetail {
  id: string;
  title: string;
  kind: string;
  description: string;
  hours: string;
  visit: string;
  lat: number;
  lng: number;
  gradient: string;
}

export interface Slot {
  slotId: string;
  dayId: string;
  currentStopId: string;
  alternateStopIds: string[];
}

export interface Day {
  id: string;
  dayNumber: number;
  label: string;
  meta: string;
  accent: Accent;
  description: string;
  slotIds: string[];
}

export interface ChatMessage {
  id: number;
  from: "ai" | "user";
  text: string;
}

export type Answers = Partial<Record<QuestionKey, string | string[]>>;
