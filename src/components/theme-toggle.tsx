"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const subscribeNoop = () => () => {};

// Track 48px, 3px padding each side, 22px knob.
const KNOB_TRAVEL = 20;
const KNOB =
  "absolute top-0.75 left-0.75 flex size-5.5 items-center justify-center rounded-full bg-card shadow-soft dark:bg-ink";
const KNOB_ICON = "size-3.5 text-sun-ink dark:text-paper";
const TRACK_ICON = "pointer-events-none absolute size-3 text-foreground/40";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // The stored theme only exists in the browser, so the switch reads "off" until hydration finishes.
  const isHydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const reduceMotion = useReducedMotion();
  const isDark = isHydrated && resolvedTheme === "dark";
  // next-themes switches CSS transitions off while it swaps the theme, so the slide runs in motion instead.
  const slide = reduceMotion ? { duration: 0 } : { type: "spring" as const, bounce: 0.2, duration: 0.35 };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-sun-soft shadow-hairline outline-none transition-transform duration-150 ease-out-strong before:absolute before:-inset-2 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.96] dark:bg-muted",
        className,
      )}
    >
      <Sun aria-hidden="true" className={cn(TRACK_ICON, "left-2")} />
      <Moon aria-hidden="true" className={cn(TRACK_ICON, "right-2")} />
      {isHydrated ? (
        <motion.span className={KNOB} initial={false} animate={{ x: isDark ? KNOB_TRAVEL : 0 }} transition={slide}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={isDark ? "moon" : "sun"}
              className="flex"
              initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.2 }}
            >
              {isDark ? <Moon aria-hidden="true" className={KNOB_ICON} /> : <Sun aria-hidden="true" className={KNOB_ICON} />}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      ) : (
        // Before hydration the knob follows the theme class next-themes sets on <html>, so it never jumps.
        <span className={cn(KNOB, "dark:translate-x-5")}>
          <Sun aria-hidden="true" className={cn(KNOB_ICON, "dark:hidden")} />
          <Moon aria-hidden="true" className={cn(KNOB_ICON, "hidden dark:block")} />
        </span>
      )}
    </button>
  );
}
