export const duration = {
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  slower: 0.6,
} as const;

export const ease = {
  outExpo: [0.16, 1, 0.3, 1] as const,
  settle: [0.22, 1, 0.36, 1] as const,
};

export const springSettle = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 0.9,
};

export const staggerChildren = (delayChildren = 0, stagger = 0.045) => ({
  animate: {
    transition: { staggerChildren: stagger, delayChildren },
  },
});
