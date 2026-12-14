import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

export interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  direction?: "top" | "bottom";
  stepDuration?: number;
}

/**
 * React Bits style BlurText adapted for mixed CJK + Latin editorial headlines.
 * Splits cleanly on punctuation, spaces, or natural CJK phrase clusters so Chinese
 * headlines animate with smooth, print-like cadence rather than flickering per glyph.
 */
function segmentEditorialHeadline(text: string): string[] {
  const rawTokens = text.split(/(\s+|[，。、：；！？·—–-])/u).filter(Boolean);
  const chunks: string[] = [];

  for (const token of rawTokens) {
    // Keep spaces and punctuation attached to previous chunk for natural kerning
    if (/^(\s+|[，。、：；！？·—–-])$/u.test(token) && chunks.length > 0) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}${token}`;
      continue;
    }

    // Break long continuous CJK spans into 3-4 character rhythmic phrases
    if (/^[\u4e00-\u9fff]{6,}$/u.test(token)) {
      for (let i = 0; i < token.length; i += 4) {
        chunks.push(token.slice(i, i + 4));
      }
    } else {
      chunks.push(token);
    }
  }

  return chunks.length > 0 ? chunks : [text];
}

export function BlurText({
  text,
  className,
  delay = 45,
  direction = "bottom",
  stepDuration = 0.42,
}: BlurTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const segments = useMemo(() => segmentEditorialHeadline(text), [text]);

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const yOffset = direction === "top" ? -14 : 14;

  return (
    <span className={cn("inline", className)}>
      {segments.map((segment, index) => (
        <motion.span
          key={`${segment}-${index}`}
          initial={{ opacity: 0, filter: "blur(8px)", y: yOffset }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{
            duration: stepDuration,
            delay: (index * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block will-change-[transform,filter,opacity]"
        >
          {segment}
        </motion.span>
      ))}
    </span>
  );
}
