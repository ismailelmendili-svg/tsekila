"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { QUESTIONS } from "@/lib/data/questions";
import { duration } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const messages = useTripStore((s) => s.messages);
  const typing = useTripStore((s) => s.typing);
  const step = useTripStore((s) => s.step);
  const completed = useTripStore((s) => s.completed);
  const pendingMulti = useTripStore((s) => s.pendingMulti);
  const bootstrapChat = useTripStore((s) => s.bootstrapChat);
  const selectSingle = useTripStore((s) => s.selectSingle);
  const toggleMulti = useTripStore((s) => s.toggleMulti);
  const submitMulti = useTripStore((s) => s.submitMulti);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bootstrapChat();
  }, [bootstrapChat]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, typing]);

  const total = QUESTIONS.length;
  const answeredCount = Math.min(step, total);
  const q = QUESTIONS[step];
  const showComposer = !!q && !typing && !completed;
  const isMulti = showComposer && q.type === "multi";
  const canContinue = pendingMulti.length > 0;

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
        <div className="relative z-10 flex-none border-b border-border/60 px-5 pb-4 pt-6">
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
            <div className="flex-none text-[12px] font-bold text-primary">
              {completed ? "All set" : `Question ${Math.min(step + 1, total)} of ${total}`}
            </div>
          </div>
          <div className="mt-3.5 flex gap-1.5">
            {QUESTIONS.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-[5px] flex-1 rounded-full transition-colors duration-300",
                  i < answeredCount
                    ? "bg-primary"
                    : i === answeredCount && !completed
                      ? "bg-primary/50"
                      : "bg-primary/12",
                )}
              />
            ))}
          </div>
        </div>

        {/* chat scroll */}
        <div
          ref={scrollRef}
          className="no-scrollbar relative z-10 flex-1 overflow-y-auto px-4 pb-2 pt-5"
        >
          <div className="mb-4 text-center">
            <span className="rounded-full bg-card/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Today · Trip planning
            </span>
          </div>

          {messages.map((m) => {
            const ai = m.from === "ai";
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: duration.base }}
                className={cn("mb-2.5 flex", ai ? "justify-start" : "justify-end")}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-[20px] px-4 py-3 text-[15px] leading-snug shadow-[0_4px_16px_-10px_rgba(0,0,0,0.4)]",
                    ai
                      ? "rounded-bl-md border border-border bg-card text-foreground"
                      : "rounded-br-md bg-primary text-primary-foreground",
                  )}
                >
                  {m.text}
                </div>
              </motion.div>
            );
          })}

          {typing && (
            <div className="mb-2.5 flex justify-start">
              <div className="flex items-center gap-1.5 rounded-[20px] rounded-bl-md border border-border bg-card px-4 py-3.5 shadow-[0_4px_16px_-10px_rgba(0,0,0,0.4)]">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 animate-pulse rounded-full bg-terracotta"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* composer */}
        <div className="relative z-10 flex-none border-t border-border/60 bg-bone/80 px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-3.5 backdrop-blur-md dark:bg-card/80">
          <AnimatePresence mode="wait">
            {showComposer && (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: duration.fast }}
              >
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt) => {
                    const selected = isMulti && pendingMulti.includes(opt);
                    return (
                      <button
                        key={opt}
                        onClick={() => (isMulti ? toggleMulti(opt) : selectSingle(opt))}
                        className={cn(
                          "rounded-2xl px-4 py-2.5 text-[14px] font-semibold transition-all",
                          selected
                            ? "border-[1.5px] border-primary bg-primary text-primary-foreground shadow-[0_8px_18px_-10px_var(--primary)]"
                            : "border-[1.5px] border-terracotta/35 bg-card text-primary",
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {isMulti && (
                  <button
                    onClick={submitMulti}
                    disabled={!canContinue}
                    className={cn(
                      "mt-2.5 w-full rounded-2xl py-3.5 text-[14.5px] font-bold transition-all",
                      canContinue
                        ? "bg-primary text-primary-foreground shadow-[0_10px_22px_-10px_var(--primary)]"
                        : "cursor-default bg-primary/10 text-muted-foreground",
                    )}
                  >
                    {canContinue ? `Continue with ${pendingMulti.length} →` : "Pick at least one"}
                  </button>
                )}
              </motion.div>
            )}

            {completed && (
              <motion.div
                key="completed"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: duration.base }}
                className="flex items-center gap-3 py-0.5"
              >
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-emerald-700">
                  <Check size={20} className="text-white" strokeWidth={2.8} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-bold text-foreground">Journey ready</div>
                  <div className="text-[12.5px] font-medium text-muted-foreground">
                    Your itinerary has grown into a tree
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
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
