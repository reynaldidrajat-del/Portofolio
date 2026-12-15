"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useT } from "@/lib/i18n";
import { ui } from "@/lib/data";
import { springSnap } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import Icon from "./Icon";

/**
 * Horizontal image slider — scroll-snap based (native swipe on touch,
 * buttons + dots for desktop).
 * - autoplay only runs while the slider is on screen and the tab is visible
 * - pauses on hover/focus; disabled under prefers-reduced-motion
 * - arrow keys, Home and End drive it from the keyboard
 */
export default function Slider({
  images,
  alt,
  accent,
  rounded = "rounded-2xl",
  aspect = "aspect-[4/3]",
  autoplay = true,
}: {
  images: string[];
  alt: string;
  accent?: string;
  rounded?: string;
  aspect?: string;
  autoplay?: boolean;
}) {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const inView = useInView(wrapperRef, { margin: "200px" });

  const count = images.length;

  const scrollTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(i, count - 1));
      const child = track.children[clamped] as HTMLElement | undefined;
      if (!child) return;
      // snap-center alignment: child center -> container center
      const target =
        child.offsetLeft - (track.clientWidth - child.clientWidth) / 2;

      // Cancel any running animation
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);

      // rAF-driven smooth scroll is more reliable across browsers than
      // behavior:'smooth'; reduced motion jumps straight to the target
      if (reduce) {
        track.scrollLeft = target;
        return;
      }
      const start = track.scrollLeft;
      const dist = target - start;
      if (Math.abs(dist) < 1) return;
      const duration = 450;
      let startTime: number | null = null;
      const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
      const step = (ts: number) => {
        if (startTime === null) startTime = ts;
        const progress = Math.min((ts - startTime) / duration, 1);
        track.scrollLeft = start + dist * easeOutCubic(progress);
        if (progress < 1) {
          animRef.current = requestAnimationFrame(step);
        } else {
          animRef.current = null;
        }
      };
      animRef.current = requestAnimationFrame(step);
    },
    [count, reduce]
  );

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // Track current index while user scrolls/swipes
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const children = Array.from(track.children) as HTMLElement[];
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      children.forEach((c, i) => {
        const cCenter = c.offsetLeft + c.clientWidth / 2;
        const d = Math.abs(cCenter - center);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      setIndex(best);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  // Autoplay: only while visible, focused-out and tab is active
  useEffect(() => {
    if (!autoplay || paused || reduce || !inView || count < 2) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setIndex((cur) => {
        const nextIdx = (cur + 1) % count;
        scrollTo(nextIdx);
        return nextIdx;
      });
    }, 3800);
    return () => clearInterval(id);
  }, [autoplay, paused, reduce, inView, count, scrollTo]);

  if (!count) return null;

  return (
    <div
      ref={wrapperRef}
      className="group/slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* the stage: image strip + controls that belong on top of the image */}
      <div className="relative">
        <div
          ref={trackRef}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              scrollTo(index + 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              scrollTo(index - 1);
            } else if (e.key === "Home") {
              e.preventDefault();
              scrollTo(0);
            } else if (e.key === "End") {
              e.preventDefault();
              scrollTo(count - 1);
            }
          }}
          className={`no-scrollbar flex ${aspect} snap-x snap-mandatory gap-3 overflow-x-auto ${rounded} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900`}
          role="region"
          aria-label={alt}
          aria-roledescription="carousel"
          tabIndex={0}
        >
          {images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${src}-${i}`}
              src={src}
              alt={`${alt} — ${i + 1}/${count}`}
              loading="lazy"
              draggable={false}
              className="h-full w-[85%] shrink-0 snap-center border border-zinc-200 bg-zinc-100 object-cover sm:w-[calc(50%-6px)]"
            />
          ))}
        </div>

        {/* Edge hint that more frames are off-screen */}
        {count > 1 && index > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r from-zinc-50 to-transparent sm:block"
          />
        )}
        {count > 1 && index < count - 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-gradient-to-l from-zinc-50 to-transparent sm:block"
          />
        )}

        {count > 1 && (
          <>
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-zinc-700 tabular-nums shadow-sm ring-1 ring-zinc-200 backdrop-blur">
              {String(index + 1).padStart(2, "0")}
              <span className="text-zinc-500">
                {" "}
                / {String(count).padStart(2, "0")}
              </span>
            </span>

            <button
              type="button"
              onClick={() => scrollTo(index - 1)}
              disabled={index === 0}
              aria-label={t(ui.prev)}
              className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-zinc-900 opacity-0 shadow-lg ring-1 ring-zinc-200 backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-0 group-hover/slider:opacity-100 sm:flex motion-reduce:hover:scale-100"
            >
              <Icon name="chevron-left" size="md" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo(index + 1)}
              disabled={index === count - 1}
              aria-label={t(ui.next)}
              className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-zinc-900 opacity-0 shadow-lg ring-1 ring-zinc-200 backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-0 group-hover/slider:opacity-100 sm:flex motion-reduce:hover:scale-100"
            >
              <Icon name="chevron-right" size="md" />
            </button>
          </>
        )}
      </div>

      {/* Dots — 24px tall hit area around an 8px indicator */}
      {count > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-1"
          role="group"
          aria-label={t(ui.goto)}
        >
          {images.map((_, i) => {
            const isActive = i === index;
            return (
              <button
                key={i}
                type="button"
                aria-current={isActive ? "true" : undefined}
                aria-label={`${t(ui.goto)} ${i + 1}`}
                onClick={() => scrollTo(i)}
                className="flex h-6 cursor-pointer items-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
              >
                <motion.span
                  aria-hidden="true"
                  className="block h-2 rounded-full"
                  animate={{
                    width: isActive ? 22 : 8,
                    backgroundColor: isActive ? accent || "#18181b" : "#d4d4d8",
                  }}
                  transition={reduce ? { duration: 0 } : springSnap}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
