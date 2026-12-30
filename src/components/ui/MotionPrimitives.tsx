"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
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
      className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-[#460b14] via-[#c98a1f] to-[#f4cf77] shadow-[0_1px_10px_rgba(201,138,31,0.45)]"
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
      initial={{ opacity: 0, y: yOffset, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.56, delay, ease: EASE_CINEMATIC }}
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
            staggerChildren: 0.045,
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
        hidden: { opacity: 0, y: 18, scale: 0.96 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.44, ease: EASE_CINEMATIC },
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
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);
  const glowX = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  return (
    <header ref={ref} className={`temple-hero-header ${className}`}>
      {/* Full-bleed Sacred Temple Gopuram Backdrop with Warm Maroon Vignette */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="h-full w-full opacity-55"
          style={{
            backgroundImage: "url('/assets/temple/sacred-temple.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center 32%",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(96deg, rgba(60,10,18,0.92) 0%, rgba(74,13,22,0.72) 45%, rgba(60,10,18,0.34) 100%)",
          }}
        />
      </motion.div>

      {/* Soft Lamp Glow */}
      <motion.div
        aria-hidden="true"
        style={{ x: glowX }}
        className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-[#f4cf77]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="hero-gold-shimmer pointer-events-none absolute inset-x-0 bottom-0 h-1"
      />

      {children}
    </header>
  );
}

export function AnimatedScoreCounter({
  value,
  max = 10,
}: {
  value: number;
  max?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.9,
      ease: EASE_CINEMATIC,
      onUpdate: (latest) => {
        setDisplay(Number.isInteger(value) ? Math.round(latest) : Number(latest.toFixed(1)));
      },
    });
    return () => controls.stop();
  }, [value]);

  return (
    <span className="tabular-nums">
      {display} / {max}
    </span>
  );
}
