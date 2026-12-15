"use client";

import { useState, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useT } from "@/lib/i18n";
import { about, profile, ui } from "@/lib/data";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import Reveal from "./Reveal";

export default function About() {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  // break-ui edge case: if the avatar URL ever fails to load, fall back to
  // initials instead of a broken-image icon
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Subtle pointer tilt — decorative only, and only for mouse users who
  // have not asked for reduced motion.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), {
    stiffness: 200,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), {
    stiffness: 200,
    damping: 20,
  });

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetTilt = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <section id="about" className="border-y border-zinc-200 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow">{t(about.heading)}</p>
          <h2 className="font-serif-d max-w-2xl text-4xl leading-[1.1] font-semibold tracking-tight text-balance text-zinc-900 sm:text-5xl">
            {t(about.title)}
          </h2>
          <p className="section-intro">{t(ui.aboutIntro)}</p>
        </Reveal>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[300px_1fr] lg:gap-16">
          <Reveal>
            <div
              className="mx-auto max-w-[260px]"
              style={{ perspective: 900 }}
            >
              <motion.div
                onPointerMove={handleMove}
                onPointerLeave={resetTilt}
                style={
                  reduce
                    ? undefined
                    : { rotateX, rotateY, transformStyle: "preserve-3d" }
                }
                className="relative will-change-transform"
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rotate-3 rounded-3xl bg-gradient-to-br from-blue-500 via-violet-500 to-rose-400 opacity-80 blur-[2px] transition-transform duration-500 motion-reduce:rotate-0"
                />
                {avatarFailed ? (
                  <div
                    role="img"
                    aria-label={profile.name}
                    className="font-serif-d relative flex aspect-square w-full items-center justify-center rounded-3xl border-4 border-white bg-zinc-900 text-6xl font-semibold text-white shadow-xl"
                  >
                    {profile.initials}
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    width={260}
                    height={260}
                    onError={() => setAvatarFailed(true)}
                    className="relative w-full rounded-3xl border-4 border-white object-cover shadow-xl"
                  />
                )}
              </motion.div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="space-y-4 text-base leading-relaxed text-zinc-600 sm:text-lg">
              {t(about.lines).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <ul className="mt-7 flex flex-wrap gap-2">
              {about.chips.map((c) => (
                <li key={c} className="chip">{c}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
