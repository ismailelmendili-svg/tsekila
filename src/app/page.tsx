"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles, RotateCcw, Wand2 } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { EXAMPLE_PROMPTS, INPUT_PLACEHOLDER } from "@/lib/data/prompts";
import { preferenceConfidence } from "@/lib/nlp";
import { duration } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const draft = useTripStore((s) => s.draft);
  const preferences = useTripStore((s) => s.preferences);
  const analysing = useTripStore((s) => s.analysing);
  const setDraft = useTripStore((s) => s.setDraft);
  const submitDescription = useTripStore((s) => s.submitDescription);
  const clearPreferences = useTripStore((s) => s.clearPreferences);

  const [touched, setTouched] = useState(false);

  const canSubmit = draft.trim().length > 2 && !analysing;
  const confidence = preferences ? preferenceConfidence(preferences) : "none";

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setTouched(true);
    submitDescription(draft);
  }

  return (
    <div className="min-h-dvh w-full bg-clay dark:bg-background sm:flex sm:items-center sm:justify-center sm:p-8">
      <div className="relative mx-auto flex h-dvh w-full flex-col overflow-hidden bg-bone dark:bg-card sm:h-[844px] sm:max-w-[420px] sm:rounded-[40px] sm:border sm:border-border sm:shadow-2xl">
        {/* background texture */}
        <div
          className="pointer-events-none absolute inset-0 z-0 text-primary/[0.05] zellige-field"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-64"
          style={{
            background:
              "radial-gradient(600px 300px at 50% -80px, color-mix(in oklab, var(--majorelle) 12%, transparent), transparent 70%)",
          }}
          aria-hidden
        />

        {/* header */}
        <div className="relative z-10 flex-none px-5 pb-4 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-primary shadow-[0_6px_16px_-6px_var(--primary)]">
              <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
                <g stroke="var(--saffron)" strokeWidth="1.4">
                  <rect x="4" y="4" width="12" height="12" />
                  <rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)" />
                </g>
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-[19px] leading-tight text-foreground">Yasmin</div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span className="text-[12.5px] font-medium text-muted-foreground">
                  Your local guide · online
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* body */}
        <div className="no-scrollbar relative z-10 flex-1 overflow-y-auto px-5 pb-4">
          <h1 className="font-display text-[27px] leading-[1.15] text-foreground">
            Marhaba. Tell me about
            <br />
            your Marrakech trip.
          </h1>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-foreground">
            Write it however you like — a sentence or a paragraph. I&apos;ll read it and
            shape the journey around what matters to you.
          </p>

          <form onSubmit={handleSubmit} className="mt-5">
            <label htmlFor="trip-description" className="sr-only">
              Describe your trip
            </label>
            <textarea
              id="trip-description"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit(e);
              }}
              placeholder={INPUT_PLACEHOLDER}
              rows={6}
              className="w-full resize-none rounded-3xl border-[1.5px] border-border bg-card px-4 py-3.5 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
            />

            <div className="mt-2 flex items-center justify-between gap-3 px-1">
              <span className="text-[11.5px] font-medium text-muted-foreground">
                {draft.trim().length > 0
                  ? `${draft.trim().split(/\s+/).length} words`
                  : "Anything at all helps"}
              </span>
              <span className="hidden text-[11.5px] font-medium text-muted-foreground sm:inline">
                ⌘ + Enter
              </span>
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                "mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-[14.5px] font-bold transition-all",
                canSubmit
                  ? "bg-primary text-primary-foreground shadow-[0_10px_22px_-10px_var(--primary)] active:scale-[0.99]"
                  : "cursor-default bg-primary/10 text-muted-foreground",
              )}
            >
              {analysing ? (
                <>
                  <Sparkles size={16} className="animate-pulse" />
                  Reading your notes…
                </>
              ) : (
                <>
                  <Wand2 size={16} />
                  {preferences ? "Re-read and rebuild" : "Build my journey"}
                </>
              )}
            </button>
          </form>

          {/* starter prompts */}
          {!preferences && !analysing && (
            <div className="mt-6">
              <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                Or start from one of these
              </div>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => setDraft(example.text)}
                    className="rounded-2xl border-[1.5px] border-terracotta/35 bg-card px-3.5 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-accent"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* what we understood */}
          <AnimatePresence>
            {preferences && !analysing && (
              <motion.div
                key="signals"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: duration.base }}
                className="mt-6 rounded-3xl border border-border bg-card/70 p-4"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Here&apos;s what I picked up
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearPreferences();
                      setTouched(false);
                    }}
                    className="flex items-center gap-1 text-[11.5px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <RotateCcw size={12} />
                    Start over
                  </button>
                </div>

                {preferences.signals.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {preferences.signals.map((signal, i) => (
                      <motion.span
                        key={`${signal.field}-${signal.label}-${i}`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: duration.fast, delay: i * 0.035 }}
                        title={signal.excerpt}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[12px] font-semibold",
                          signal.field === "avoid"
                            ? "bg-muted text-muted-foreground line-through"
                            : "bg-primary/12 text-primary",
                        )}
                      >
                        {signal.label}
                      </motion.span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                    I couldn&apos;t pin anything specific down in that — I&apos;ll show you
                    the classic Marrakech route. Add a few details and I&apos;ll tailor it.
                  </p>
                )}

                {confidence === "low" && (
                  <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                    Tell me a little more — how long you&apos;re staying, who&apos;s with
                    you, or what you&apos;d rather skip — and I can go further.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* footer CTA */}
        <div className="relative z-10 flex-none border-t border-border/60 bg-bone/80 px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-3.5 backdrop-blur-md dark:bg-card/80">
          <AnimatePresence mode="wait">
            {preferences && !analysing ? (
              <motion.div
                key="ready"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: duration.base }}
                className="flex items-center gap-3 py-0.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-bold text-foreground">Journey ready</div>
                  <div className="truncate text-[12.5px] font-medium text-muted-foreground">
                    {preferences.signals.length > 0
                      ? `Tailored to ${preferences.signals.length} thing${
                          preferences.signals.length === 1 ? "" : "s"
                        } you mentioned`
                      : "The classic route, ready to explore"}
                  </div>
                </div>
                <Link
                  href="/journey"
                  className="flex flex-none items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-[13px] font-bold text-primary-foreground shadow-[0_10px_22px_-10px_var(--primary)]"
                >
                  Explore
                  <ArrowRight size={15} />
                </Link>
              </motion.div>
            ) : (
              <motion.p
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.fast }}
                className="py-2 text-center text-[12.5px] font-medium text-muted-foreground"
              >
                {touched && !canSubmit && !analysing
                  ? "Add a few words about your trip first."
                  : "Nine hand-picked stops, reshuffled around your answer."}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
