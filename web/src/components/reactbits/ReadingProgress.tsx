import { motion, useScroll, useSpring } from "motion/react";

/**
 * Hairline editorial reading progress indicator pinned beneath the sticky masthead.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-primary"
    />
  );
}
