"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-blue-800 via-blue-500 to-yellow-400 shadow-[0_1px_10px_rgba(29,78,216,0.45)]"
    />
  );
}

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function RevealSection({
  children,
  className = "",
  delay = 0,
  yOffset = 22,
}: RevealSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.58, delay, ease: EASE_CINEMATIC }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
}

export function StaggerGrid({ children, className = "" }: StaggerGridProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.055,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.48, ease: EASE_CINEMATIC },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxTempleHero({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const glowX = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <header ref={ref} className={`temple-hero-header ${className}`}>
      {/* Parallax Sacred Temple Gopuram Backdrop */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-35 sm:w-2/3 lg:w-3/5"
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage: "url('/assets/temple/sacred-temple.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center 34%",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,0.95) 28%, transparent 96%)",
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,0.95) 28%, transparent 96%)",
          }}
        />
      </motion.div>

      {/* Luminous Golden-Blue Aura Drift */}
      <motion.div
        aria-hidden="true"
        style={{ x: glowX }}
        className="pointer-events-none absolute -left-24 -top-20 h-64 w-64 rounded-full bg-yellow-300/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="hero-gold-shimmer pointer-events-none absolute inset-x-0 bottom-0 h-1"
      />

      {children}
    </header>
  );
}
