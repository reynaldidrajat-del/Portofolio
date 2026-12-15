"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { nav, profile } from "@/lib/data";
import { EASE, springSnap } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import Icon from "./Icon";

const links = [
  { id: "work", href: "#work", label: nav.work },
  { id: "about", href: "#about", label: nav.about },
  { id: "path", href: "#path", label: nav.path },
  { id: "contact", href: "#contact", label: nav.contact },
];

export default function Navbar() {
  const { locale, setLocale } = useLanguage();
  const reduce = usePrefersReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      // above the first section nothing is "current" anymore
      if (window.scrollY < 220) setActive("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy: the section crossing the middle of the viewport is current.
  useEffect(() => {
    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Escape closes the mobile menu and returns focus to its trigger.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? "border-b border-zinc-200 bg-white/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        className="safe-x mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"
        aria-label="Main"
      >
        <a
          href="#top"
          className="font-serif-d flex items-center gap-2 rounded-xl text-lg font-semibold tracking-tight text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 font-sans text-sm font-bold text-white">
            {profile.initials}
          </span>
          <span className="hidden sm:block">{profile.shortName}</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const isActive = active === l.href;
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                    isActive
                      ? "text-white"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-zinc-900"
                      transition={reduce ? { duration: 0 } : springSnap}
                    />
                  )}
                  <span className="relative z-10">{l.label[locale]}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <div
            className="flex rounded-full border border-zinc-200 bg-white p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Language / Bahasa"
          >
            {(["en", "id"] as const).map((l) => {
              const isActive = locale === l;
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  aria-pressed={isActive}
                  className={`relative cursor-pointer rounded-full px-2.5 py-1 uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                    isActive ? "text-white" : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="lang-active"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-zinc-900"
                      transition={reduce ? { duration: 0 } : springSnap}
                    />
                  )}
                  <span className="relative z-10">{l}</span>
                </button>
              );
            })}
          </div>

          <a
            href={profile.cv}
            download
            className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 md:inline-flex"
          >
            CV
            <Icon name="download" size="sm" />
          </a>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="cursor-pointer rounded-full p-2 text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 md:hidden"
          >
            <AnimatePresence initial={false} mode="wait">
              <motion.span
                key={open ? "close" : "menu"}
                initial={reduce ? false : { opacity: 0, rotate: -60 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 60 }}
                transition={
                  reduce ? { duration: 0 } : { duration: 0.18, ease: EASE }
                }
                className="block"
              >
                <Icon name={open ? "close" : "menu"} size="lg" />
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.22, ease: EASE }
            }
            className="absolute inset-x-0 top-full border-t border-zinc-200 bg-white/95 shadow-xl shadow-zinc-900/5 backdrop-blur-md md:hidden"
          >
            <ul className="safe-x space-y-1 px-5 py-4">
              {links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: reduce ? 0 : 0.04 * i + 0.05,
                    duration: reduce ? 0 : 0.24,
                    ease: EASE,
                  }}
                >
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={active === l.href ? "location" : undefined}
                    className={`font-serif-d block rounded-xl px-3 py-3 text-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                      active === l.href
                        ? "bg-zinc-100 text-zinc-900"
                        : "text-zinc-900 hover:bg-zinc-100"
                    }`}
                  >
                    {l.label[locale]}
                  </a>
                </motion.li>
              ))}
              <motion.li
                initial={reduce ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: reduce ? 0 : 0.04 * links.length + 0.05,
                  duration: reduce ? 0 : 0.24,
                  ease: EASE,
                }}
                className="pt-1"
              >
                <a
                  href={profile.cv}
                  download
                  onClick={() => setOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 px-4 py-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                >
                  <Icon name="download" size="sm" />
                  Download CV
                </a>
              </motion.li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
