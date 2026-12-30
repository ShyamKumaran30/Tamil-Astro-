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

// Deterministic star positions (avoids React hydration mismatches)
const STAR_POINTS: Array<{ x: string; y: string; s: number; dur: string; delay: string }> = [
  { x: "5%", y: "8%", s: 2, dur: "3.2s", delay: "0.2s" },
  { x: "14%", y: "18%", s: 1.5, dur: "4.1s", delay: "1.1s" },
  { x: "22%", y: "6%", s: 2.5, dur: "3.7s", delay: "0.5s" },
  { x: "31%", y: "15%", s: 1.5, dur: "4.6s", delay: "0.8s" },
  { x: "39%", y: "9%", s: 2, dur: "3.5s", delay: "1.6s" },
  { x: "48%", y: "14%", s: 1.5, dur: "4.3s", delay: "0.3s" },
  { x: "57%", y: "5%", s: 2.5, dur: "3.9s", delay: "1.2s" },
  { x: "66%", y: "12%", s: 1.5, dur: "4.2s", delay: "0.7s" },
  { x: "74%", y: "7%", s: 2, dur: "3.4s", delay: "1.9s" },
  { x: "83%", y: "16%", s: 1.5, dur: "4.5s", delay: "0.4s" },
  { x: "91%", y: "9%", s: 2.2, dur: "3.6s", delay: "1.4s" },
  { x: "8%", y: "28%", s: 1.4, dur: "4.8s", delay: "0.9s" },
  { x: "27%", y: "25%", s: 2, dur: "3.8s", delay: "1.5s" },
  { x: "62%", y: "24%", s: 1.8, dur: "4.0s", delay: "0.6s" },
  { x: "79%", y: "26%", s: 1.5, dur: "3.3s", delay: "1.8s" },
  { x: "95%", y: "22%", s: 2, dur: "4.4s", delay: "0.1s" },
  { x: "18%", y: "34%", s: 1.5, dur: "4.2s", delay: "1.3s" },
  { x: "52%", y: "31%", s: 1.8, dur: "3.6s", delay: "0.8s" },
];

export function CosmicSkyBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Twinkling Starfield across Upper Twilight Sky */}
      {STAR_POINTS.map((st, idx) => (
        <span
          key={idx}
          className="star-twinkle absolute rounded-full bg-[#fff5d6]"
          style={
            {
              left: st.x,
              top: st.y,
              width: `${st.s}px`,
              height: `${st.s}px`,
              boxShadow: "0 0 8px rgba(255, 240, 195, 0.9)",
              "--tw-dur": st.dur,
              "--tw-delay": st.delay,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Luminous Full Moon top-right */}
      <div
        className="absolute right-[3%] top-[10%] h-9 w-9 rounded-full opacity-90 sm:h-11 sm:w-11"
        style={{
          background:
            "radial-gradient(circle at 38% 36%, #ffffff 0%, #ede8fb 58%, #c7b8e6 100%)",
          boxShadow: "0 0 28px 6px rgba(240, 232, 255, 0.45)",
        }}
      />

      {/* Golden Dawn Sun Glow at Bottom Horizon */}
      <div
        className="absolute bottom-[-60px] left-[58%] h-[220px] w-[420px] -translate-x-1/2 rounded-full opacity-80 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255,244,196,0.95) 0%, rgba(252,203,128,0.45) 55%, transparent 80%)",
        }}
      />

      {/* Soft Distant Mountain Layers at Bottom */}
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-28 w-full opacity-75 sm:h-36"
      >
        <path
          d="M0,150 Q160,90 340,128 T720,115 T1100,130 T1440,102 L1440,200 L0,200 Z"
          fill="rgba(128, 86, 146, 0.34)"
        />
        <path
          d="M0,168 Q220,125 460,155 T920,145 T1260,158 T1440,138 L1440,200 L0,200 Z"
          fill="rgba(96, 56, 118, 0.48)"
        />
      </svg>

      {/* Bottom-left Sacred Temple Gopuram Accent */}
      <div
        className="absolute bottom-0 left-0 h-44 w-44 opacity-25 sm:h-64 sm:w-64 sm:opacity-35"
        style={{
          backgroundImage: "url('/assets/temple/sacred-temple.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center bottom",
          maskImage:
            "radial-gradient(circle at 22% 88%, rgba(0,0,0,0.95) 36%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(circle at 22% 88%, rgba(0,0,0,0.95) 36%, transparent 78%)",
        }}
      />
    </div>
  );
}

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
      className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-[#5a1f73] via-[#f4be44] to-[#ffe69a] shadow-[0_1px_10px_rgba(244,190,68,0.55)]"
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
  yOffset = 20,
}: RevealSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.52, delay, ease: EASE_CINEMATIC }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.04,
            delayChildren: 0.03,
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
        hidden: { opacity: 0, y: 16, scale: 0.96 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.4, ease: EASE_CINEMATIC },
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
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  return (
    <header ref={ref} className={`temple-hero-header ${className}`}>
      <motion.div
        aria-hidden="true"
        style={{ y: bgY }}
        className="pointer-events-none absolute inset-0 opacity-30"
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage: "url('/assets/temple/sacred-temple.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center 30%",
          }}
        />
      </motion.div>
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
        setDisplay(
          Number.isInteger(value) ? Math.round(latest) : Number(latest.toFixed(1))
        );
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

const WHEEL_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

export function GoldenZodiacWheel({ className = "" }: { className?: string }) {
  return (
    <div className={`relative select-none ${className}`} aria-hidden="true">
      {/* Radiant Outer Halo */}
      <div
        className="absolute inset-0 rounded-full blur-xl"
        style={{
          background:
            "radial-gradient(circle, rgba(252,211,99,0.52) 0%, rgba(231,162,36,0.22) 55%, transparent 75%)",
        }}
      />

      {/* Slowly Rotating 12-Sign Ring */}
      <svg
        viewBox="0 0 240 240"
        className="animate-spin-very-slow relative h-full w-full drop-shadow-[0_0_16px_rgba(244,190,68,0.65)]"
      >
        <defs>
          <radialGradient id="zodiacCoreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7d6" />
            <stop offset="45%" stopColor="#f4be44" />
            <stop offset="100%" stopColor="#9e6212" stopOpacity="0.2" />
          </radialGradient>
        </defs>

        <circle
          cx="120"
          cy="120"
          r="108"
          fill="rgba(42,14,62,0.55)"
          stroke="#f4be44"
          strokeWidth="3.5"
        />
        <circle
          cx="120"
          cy="120"
          r="98"
          fill="none"
          stroke="rgba(255,232,170,0.6)"
          strokeWidth="1.2"
        />
        <circle
          cx="120"
          cy="120"
          r="66"
          fill="url(#zodiacCoreGrad)"
          fillOpacity="0.25"
          stroke="#f4be44"
          strokeWidth="2"
        />

        {/* 12 Sector Dividers + Zodiac Glyphs */}
        {WHEEL_GLYPHS.map((glyph, i) => {
          const angleDeg = i * 30;
          const midDeg = angleDeg + 15;
          const rad = (angleDeg * Math.PI) / 180;
          const midRad = (midDeg * Math.PI) / 180;
          const x1 = 120 + 66 * Math.cos(rad);
          const y1 = 120 + 66 * Math.sin(rad);
          const x2 = 120 + 108 * Math.cos(rad);
          const y2 = 120 + 108 * Math.sin(rad);
          const gx = 120 + 84 * Math.cos(midRad);
          const gy = 120 + 84 * Math.sin(midRad);
          return (
            <g key={glyph}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(244,190,68,0.65)"
                strokeWidth="1.2"
              />
              <text
                x={gx}
                y={gy}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#ffe599"
                fontSize="16"
                fontWeight="700"
                transform={`rotate(${midDeg + 90}, ${gx}, ${gy})`}
              >
                {glyph}
              </text>
            </g>
          );
        })}

        {/* Inner 8-Pointed Starburst */}
        <path
          d="M120 62 L127 103 L162 78 L137 113 L178 120 L137 127 L162 162 L127 137 L120 178 L113 137 L78 162 L103 127 L62 120 L103 113 L78 78 L113 103 Z"
          fill="#ffe499"
          stroke="#c98212"
          strokeWidth="1"
        />
        <circle cx="120" cy="120" r="9" fill="#ffffff" />
      </svg>
    </div>
  );
}
