import { useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  padZero?: number;
  className?: string;
}

/**
 * React Bits style spring CountUp for editorial KPI metrics and Star counts.
 */
export function CountUp({
  to,
  from = 0,
  duration = 1.1,
  delay = 0,
  prefix = "",
  suffix = "",
  separator = ",",
  padZero,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "0px" });

  const damping = 20 + 40 * (1 / Math.max(0.3, duration));
  const stiffness = 100 * (1 / Math.max(0.3, duration));

  const motionValue = useMotionValue(from);
  const springValue = useSpring(motionValue, { damping, stiffness });

  const formatValue = (val: number) => {
    const rounded = Math.round(val);
    if (padZero && rounded >= 0) {
      return `${prefix}${String(rounded).padStart(padZero, "0")}${suffix}`;
    }
    const formatted = separator
      ? rounded.toLocaleString("en-US").replace(/,/g, separator)
      : String(rounded);
    return `${prefix}${formatted}${suffix}`;
  };

  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = formatValue(prefersReducedMotion ? to : from);
    }
    if (prefersReducedMotion || !inView) return;

    const timer = window.setTimeout(() => {
      motionValue.set(to);
    }, delay * 1000);

    return () => window.clearTimeout(timer);
  }, [inView, to, from, delay, prefersReducedMotion, motionValue]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const unsubscribe = springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = formatValue(latest);
      }
    });
    return () => unsubscribe();
  }, [springValue, prefersReducedMotion, prefix, suffix, separator, padZero]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {formatValue(prefersReducedMotion ? to : from)}
    </span>
  );
}
