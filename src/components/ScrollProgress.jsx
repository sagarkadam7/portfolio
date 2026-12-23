import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-signal"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
}
