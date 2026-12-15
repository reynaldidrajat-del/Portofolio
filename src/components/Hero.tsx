"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useLanguage, useT } from "@/lib/i18n";
import { hero, marquee, profile, ui } from "@/lib/data";
import { EASE, staggerContainer, staggerItem } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import HeroCarousel from "./HeroCarousel";
import Icon from "./Icon";

export default function Hero() {
  const t = useT();
  const { locale } = useLanguage();
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const roles = hero.roles[locale];
  const [roleIndex, setRoleIndex] = useState(0);
  const activeRole = roles[roleIndex % roles.length];

  // Parallax on the decorative blobs only — text stays crisp because
  // transform animations on text force GPU layers with rougher antialiasing.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const blobY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  useEffect(() => {
    if (reduce || roles.length < 2) return;
    const id = setInterval(
      () => setRoleIndex((i) => (i + 1) % roles.length),
      3400
    );
    return () => clearInterval(id);
  }, [reduce, roles.length]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden pt-28 pb-10 sm:pt-32"
    >
      {/* colorful blob background, parallaxed */}
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { y: blobY }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-400/15 blur-[110px]" />
        <div className="absolute top-10 -right-24 h-80 w-80 rounded-full bg-rose-400/15 blur-[110px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-amber-300/20 blur-[100px]">
          <motion.div
            animate={reduce ? undefined : { scale: [1, 1.15, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full rounded-full bg-amber-300/30 blur-[60px]"
          />
        </div>
      </motion.div>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          variants={staggerContainer}
          initial={reduce ? false : "hidden"}
          animate="show"
        >
          <motion.div variants={staggerItem}>
            <p className="chip mb-6">
              <span
                className="mr-2 inline-block h-2 w-2 rounded-full bg-green-500"
                aria-hidden="true"
              />
              {t({ en: "Open to work", id: "Terbuka untuk peluang" })}
            </p>
          </motion.div>

          {/* Serif editorial name — elegant, not oversized */}
          <motion.h1
            variants={staggerItem}
            className="font-serif-d text-5xl leading-[1.05] font-semibold tracking-tight text-balance text-zinc-900 sm:text-7xl"
          >
            Reynaldi{" "}
            <span className="font-normal text-zinc-500 italic">Drajat</span>
          </motion.h1>

          <motion.div
            variants={staggerItem}
            className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            {/* the name of each role is announced once; the visual rotator is decorative */}
            <span className="sr-only">{roles.join(", ")}</span>
            <span
              aria-hidden="true"
              className="inline-grid overflow-hidden text-lg font-semibold text-blue-600 sm:text-xl"
            >
              {roles.map((r) => (
                <span
                  key={r}
                  className="invisible col-start-1 row-start-1 whitespace-nowrap"
                >
                  {r}
                </span>
              ))}
              <AnimatePresence initial={false} mode="wait">
                <motion.span
                  key={activeRole}
                  className="col-start-1 row-start-1 whitespace-nowrap"
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {activeRole}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-zinc-300" aria-hidden="true">
              ·
            </span>
            <span className="text-base text-zinc-600">
              {profile.location[locale]}
            </span>
          </motion.div>

          <motion.div variants={staggerItem}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-600">
              {t(hero.tagline)}
            </p>
            <p className="section-intro">{t(hero.heroIntro)}</p>
          </motion.div>

          <motion.div
            variants={staggerItem}
            className="mt-8 flex flex-wrap gap-4"
          >
            <a href="#work" className="btn-primary">
              {t(hero.cta)}
              <Icon name="arrow-right" size="sm" />
            </a>
            <a href={profile.cv} download className="btn-ghost">
              <Icon name="download" size="sm" />
              CV
            </a>
          </motion.div>

          <motion.div variants={staggerItem} className="mt-10">
            <a
              href="#work"
              aria-label={t({
                en: "Scroll to selected work",
                id: "Gulir ke karya pilihan",
              })}
              className="group inline-flex items-center gap-3 rounded-full text-xs font-semibold tracking-[0.18em] text-zinc-500 uppercase transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
            >
              <span className="relative flex h-9 w-5 items-start justify-center rounded-full border border-zinc-300 pt-1.5">
                <motion.span
                  aria-hidden="true"
                  className="h-1.5 w-1 rounded-full bg-zinc-400 group-hover:bg-zinc-900"
                  animate={
                    reduce ? undefined : { y: [0, 10, 0], opacity: [1, 0.2, 1] }
                  }
                  transition={{
                    duration: 1.9,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </span>
              {t(ui.scroll)}
            </a>
          </motion.div>

          {/* Hero carousel — big visual hook */}
          <motion.div variants={staggerItem} className="mt-14">
            <HeroCarousel
              images={hero.slides.map((s) => s.src)}
              alt={t({
                en: "Selected system screenshots",
                id: "Pilihan tangkapan layar sistem",
              })}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Marquee */}
      <div
        className="group/marquee mt-14 border-y border-zinc-200 bg-white py-3.5"
        aria-hidden="true"
      >
        <div className="flex overflow-hidden">
          <div className="animate-marquee flex shrink-0 items-center gap-8 pr-8 group-hover/marquee:[animation-play-state:paused]">
            {[...marquee, ...marquee].map((word, i) => (
              <span
                key={i}
                className="flex items-center gap-8 text-xs font-semibold tracking-[0.18em] whitespace-nowrap text-zinc-500 uppercase"
              >
                {word}
                <span className="h-1 w-1 shrink-0 rounded-full bg-blue-500" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
