import type { Accent } from "@/lib/types";

// CSS custom-property references, for contexts (SVG stroke/fill, inline
// gradients) where Tailwind utility classes can't reach.
export const ACCENT_VARS: Record<Accent, { deep: string; light: string }> = {
  terracotta: { deep: "var(--terracotta-deep)", light: "var(--terracotta)" },
  majorelle: { deep: "var(--majorelle-deep)", light: "var(--majorelle)" },
  saffron: { deep: "var(--saffron-deep)", light: "var(--saffron)" },
};

// Tailwind utility class fragments, for badges/buttons/borders.
export const ACCENT_CLASS: Record<
  Accent,
  { text: string; bg: string; bgSolid: string; border: string; ring: string }
> = {
  terracotta: {
    text: "text-terracotta-deep dark:text-terracotta",
    bg: "bg-terracotta/12 dark:bg-terracotta/16",
    bgSolid: "bg-terracotta-deep dark:bg-terracotta",
    border: "border-terracotta/30",
    ring: "ring-terracotta/40",
  },
  majorelle: {
    text: "text-majorelle-deep dark:text-majorelle",
    bg: "bg-majorelle/12 dark:bg-majorelle/16",
    bgSolid: "bg-majorelle-deep dark:bg-majorelle",
    border: "border-majorelle/30",
    ring: "ring-majorelle/40",
  },
  saffron: {
    text: "text-saffron-deep dark:text-saffron",
    bg: "bg-saffron/12 dark:bg-saffron/16",
    bgSolid: "bg-saffron-deep dark:bg-saffron",
    border: "border-saffron/30",
    ring: "ring-saffron/40",
  },
};
