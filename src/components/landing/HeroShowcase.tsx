"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { LandingHeroConfig } from "@/lib/landing/hero-settings";
import { cn } from "@/lib/utils";

export function HeroShowcase({ config }: { config: LandingHeroConfig }) {
  const slides = config.slides;
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalMs = Math.max(3, config.intervalSeconds || 5) * 1000;

  useEffect(() => {
    if (slides.length <= 1) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs]);

  const current = slides[activeIndex] || slides[0];

  return (
    <section className="relative z-10 flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden bg-[#0a1324] text-white">
      {/* Full-bleed crossfading education photography backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={`${slide.imageUrl}-${idx}`}
              className={cn(
                "absolute inset-0 transition-all duration-[1400ms] ease-out",
                isActive ? "scale-100 opacity-55" : "scale-105 opacity-0",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imageUrl}
                alt=""
                className="h-full w-full object-cover object-center"
              />
            </div>
          );
        })}

        {/* Atmospheric navy + honey editorial scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 15% 24%, rgba(232,175,65,0.18), transparent 62%), linear-gradient(180deg, rgba(10,19,36,0.72) 0%, rgba(10,19,36,0.58) 46%, rgba(10,19,36,0.92) 100%)",
          }}
        />

        {/* Subtle architectural coordinate grid */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-12 sm:px-6 md:px-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div className="mb-in">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-honey" />
              {config.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-[2.75rem] leading-[1.03] tracking-[-0.03em] text-white sm:text-[3.65rem] lg:text-[4.4rem]">
              {config.headlineLine1}
              <span className="block text-[#f0c754]">
                {config.headlineHighlight}
              </span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/80 sm:text-[16.5px]">
              {config.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/register?role=mentee"
                className="btn-honey !px-6 !py-3 text-[13.5px] shadow-[0_12px_32px_rgba(232,175,65,0.28)]"
              >
                Start free
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/mentors"
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 text-[13.5px] font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                style={{ color: "#ffffff" }}
              >
                View mentors
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          {/* Right-hand precision-framed rotating showcase */}
          {current ? (
            <div className="mb-in relative" style={{ animationDelay: "120ms" }}>
              <div className="relative rounded-2xl border border-white/15 bg-[#0b1322]/65 p-2 shadow-[0_32px_80px_-20px_rgba(5,10,20,0.75)] backdrop-blur-xl">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-1 -left-1 z-20 h-3 w-3 border-t-2 border-l-2 border-honey"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-1 -right-1 z-20 h-3 w-3 border-t-2 border-r-2 border-honey"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-1 -left-1 z-20 h-3 w-3 border-b-2 border-l-2 border-honey"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-1 -right-1 z-20 h-3 w-3 border-b-2 border-r-2 border-honey"
                />

                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0e172a]">
                  {slides.map((slide, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <div
                        key={`card-${slide.imageUrl}-${idx}`}
                        className={cn(
                          "absolute inset-0 transition-all duration-1000 ease-out",
                          isActive
                            ? "scale-100 opacity-100"
                            : "pointer-events-none scale-105 opacity-0",
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.imageUrl}
                          alt={slide.title}
                          className="h-full w-full object-cover object-center"
                        />
                        <div
                          aria-hidden
                          className="absolute inset-0 bg-gradient-to-t from-[#081020]/90 via-[#081020]/25 to-transparent"
                        />
                      </div>
                    );
                  })}

                  {/* Top badge + slide counter */}
                  <div className="absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a1324]/75 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-honey" />
                      {current.badge}
                    </span>
                    <span className="rounded-full border border-white/15 bg-[#0a1324]/75 px-2.5 py-1 text-[10.5px] font-semibold tabular-nums text-white/80 backdrop-blur-md">
                      0{activeIndex + 1} / 0{slides.length}
                    </span>
                  </div>

                  {/* Bottom editorial caption */}
                  <div className="absolute inset-x-4 bottom-4 z-10">
                    <p className="text-[15px] font-semibold leading-snug text-white">
                      {current.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-white/75">
                      {current.caption}
                    </p>
                  </div>
                </div>

                {/* Slide selector pills */}
                {slides.length > 1 ? (
                  <div className="mt-2 flex items-center gap-1.5 px-1">
                    {slides.map((slide, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={`dot-${idx}`}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Show slide ${idx + 1}: ${slide.badge}`}
                          className={cn(
                            "h-1 flex-1 rounded-full transition-all duration-300",
                            isActive
                              ? "bg-honey"
                              : "bg-white/20 hover:bg-white/40",
                          )}
                        />
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Minimal hairline bottom strip anchored cleanly at the bottom of the full-screen hero */}
      <div className="relative z-10 border-t border-white/10 bg-[#081020]/50 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-[12.5px] text-white/70 sm:px-6 md:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-2 text-white/90">
              <span className="h-1 w-1 rounded-full bg-honey" />
              300+ vetted mentors
            </span>
            <span className="inline-flex items-center gap-2 text-white/90">
              <span className="h-1 w-1 rounded-full bg-honey" />
              1,000+ mentees growing
            </span>
            <span className="hidden text-white/60 md:inline">
              {config.bottomNote}
            </span>
          </div>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-honey"
          >
            See how it works
            <ArrowUpRight size={13.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}
