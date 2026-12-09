"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Thin honey scroll-progress hairline pinned under the header.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(next);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-honey via-[#f5d07a] to-honey transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/**
 * Reference-style full-bleed hero backdrop with subtle scroll parallax,
 * atmospheric navy/honey scrim, and architectural bottom fade into #faf9f7.
 */
export function HeroStageBackdrop({
  src = "/brand/photos/hero.jpg",
}: {
  src?: string;
}) {
  const imgWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = imgWrapRef.current;
      if (!el) return;
      const y = Math.min(window.scrollY, 900);
      const translate = y * 0.22;
      const scale = 1.04 + y * 0.00009;
      el.style.transform = `translate3d(0, ${translate}px, 0) scale(${scale})`;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-[100svh] min-h-[760px] overflow-hidden bg-[#0a1324]"
    >
      <div
        ref={imgWrapRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(0, 0, 0) scale(1.04)" }}
      >
        <Image
          src={src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_32%] opacity-60"
        />
      </div>

      {/* Deep editorial navy + honey atmospheric scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 18% 22%, rgba(232,175,65,0.16), transparent 60%), linear-gradient(180deg, rgba(10,19,36,0.72) 0%, rgba(10,19,36,0.58) 42%, rgba(10,19,36,0.86) 80%, #faf9f7 100%)",
        }}
      />

      {/* Subtle architectural coordinate grid */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.35) 60%, transparent 100%)",
        }}
      />
    </div>
  );
}

/**
 * Scroll-triggered entrance animation (plays once when visible).
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  direction = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left" | "right" | "scale";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    direction === "left"
      ? "translate3d(-24px, 0, 0)"
      : direction === "right"
        ? "translate3d(24px, 0, 0)"
        : direction === "scale"
          ? "translate3d(0, 18px, 0) scale(0.97)"
          : "translate3d(0, 26px, 0)";

  return (
    <div
      ref={ref}
      className={cn("will-change-[transform,opacity,filter]", className)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0, 0, 0) scale(1)" : hiddenTransform,
        filter: visible ? "blur(0px)" : "blur(4px)",
        transition: `opacity 720ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 780ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, filter 720ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
