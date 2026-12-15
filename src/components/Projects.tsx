"use client";

import { motion } from "framer-motion";
import { useLanguage, useT } from "@/lib/i18n";
import { projects, ui } from "@/lib/data";
import { springSoft } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import Reveal from "./Reveal";
import Slider from "./Slider";

export default function Projects() {
  const t = useT();
  const { locale } = useLanguage();
  const reduce = usePrefersReducedMotion();

  return (
    <section id="work" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow">{t({ en: "Portfolio", id: "Portofolio" })}</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif-d text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-5xl">
              {t(ui.workLabel)}
              <span className="text-blue-600">.</span>
            </h2>
            <p className="hidden text-sm font-medium text-zinc-500 sm:block">
              {t(ui.workNote)}
            </p>
          </div>
          <p className="section-intro">{t(ui.workIntro)}</p>
        </Reveal>

        <div className="mt-14 space-y-16 sm:space-y-20">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={60}>
              <article className="group grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
                {/* Text column — minimal */}
                <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold tracking-widest text-zinc-500 tabular-nums uppercase">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px w-8 transition-all duration-300 group-hover:w-12"
                      style={{ background: p.accent }}
                    />
                  </div>
                  <h3 className="font-serif-d mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance text-zinc-900 sm:text-4xl">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-base font-medium text-zinc-500">
                    {p.tagline[locale]}
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-zinc-600">
                    {p.description[locale]}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {p.tags.map((tag) => (
                      <li key={tag} className="chip">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Slider column — mounted like a print, lifts on hover */}
                <motion.div
                  className={i % 2 === 1 ? "lg:order-1" : ""}
                  whileHover={reduce ? undefined : { y: -6 }}
                  transition={springSoft}
                >
                  <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-2 shadow-sm transition-shadow duration-300 group-hover:shadow-xl group-hover:shadow-zinc-900/5">
                    <Slider
                      images={p.images}
                      alt={p.title}
                      accent={p.accent}
                      aspect="aspect-[16/10]"
                      rounded="rounded-[1rem]"
                      autoplay={false}
                    />
                  </div>
                </motion.div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
