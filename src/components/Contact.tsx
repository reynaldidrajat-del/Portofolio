"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useT } from "@/lib/i18n";
import { contact, profile, ui } from "@/lib/data";
import { springSoft } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import Icon, { type IconName } from "./Icon";
import Reveal from "./Reveal";

type ContactLink = {
  label: string;
  value: string;
  href: string;
  icon: IconName;
  external?: boolean;
  email?: boolean;
};

/** Clipboard API first, hidden-textarea fallback for stricter browsers. */
async function writeToClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(field);
    return ok;
  } catch {
    return false;
  }
}

export default function Contact() {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const year = new Date().getFullYear();
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const links: ContactLink[] = [
    {
      label: "Email",
      value: profile.email,
      href: `mailto:${profile.email}`,
      icon: "mail",
      email: true,
    },
    {
      label: "GitHub",
      value: `github.com/${profile.githubUser}`,
      href: profile.github,
      icon: "github",
      external: true,
    },
    {
      label: "LinkedIn",
      value: "in/reynaldidrajat",
      href: profile.linkedin,
      icon: "linkedin",
      external: true,
    },
  ];

  const headingWords = t(contact.heading).split(" ");
  const lastWord = headingWords.pop();

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const copyEmail = async () => {
    const ok = await writeToClipboard(profile.email);
    if (!ok) return;
    setCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section id="contact" className="border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <p className="eyebrow justify-center">
            {t({ en: "Contact", id: "Kontak" })}
          </p>
          <h2 className="font-serif-d mx-auto max-w-3xl text-center text-4xl leading-[1.1] font-semibold tracking-tight text-balance text-zinc-900 sm:text-6xl">
            {headingWords.join(" ")}{" "}
            <span className="bg-gradient-to-r from-blue-700 via-violet-700 to-rose-600 bg-clip-text text-transparent italic">
              {lastWord}
            </span>
          </h2>
          <p className="section-intro mx-auto text-center">{t(contact.intro)}</p>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-10 flex justify-center">
            <a
              href={`mailto:${profile.email}`}
              className="btn-primary px-10 py-3.5 text-base"
            >
              <Icon name="mail" size="sm" />
              {t(contact.cta)}
            </a>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <ul className="mx-auto mt-14 grid max-w-3xl gap-3 sm:grid-cols-3">
            {links.map((l) => (
              <motion.li
                key={l.label}
                whileHover={reduce ? undefined : { y: -4 }}
                transition={springSoft}
              >
                <div className="group relative h-full">
                  <a
                    href={l.href}
                    target={l.external ? "_blank" : undefined}
                    rel={l.external ? "noopener noreferrer" : undefined}
                    className={`flex h-full flex-col rounded-2xl border border-zinc-200 p-5 transition-colors duration-200 hover:border-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                      l.email ? "pr-16" : ""
                    }`}
                  >
                    <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900 transition-colors duration-200 group-hover:bg-zinc-900 group-hover:text-white">
                      <Icon name={l.icon} size="sm" />
                    </span>
                    <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
                      {l.label}
                    </span>
                    <span
                      title={l.value}
                      className="mt-1 block truncate text-sm font-semibold text-zinc-900 transition-colors group-hover:text-blue-700"
                    >
                      {l.value}
                    </span>
                  </a>

                  {l.email && (
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label={t(ui.copyEmail)}
                      className="absolute top-2.5 right-2.5 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                    >
                      <Icon name={copied ? "check" : "copy"} size="sm" />
                    </button>
                  )}
                </div>
              </motion.li>
            ))}
          </ul>
          <p className="sr-only" aria-live="polite">
            {copied ? t(ui.copied) : ""}
          </p>
        </Reveal>

        <footer className="mt-20 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-8 text-sm text-zinc-500 sm:flex-row">
          <p>
            © {year} {profile.name}
          </p>
          <p>
            {t({ en: "Made with", id: "Dibuat dengan" })}{" "}
            <span className="font-medium text-zinc-700">Next.js</span> ·{" "}
            {t({
              en: "set in Fraunces & Inter",
              id: "dengan huruf Fraunces & Inter",
            })}
          </p>
        </footer>
      </div>
    </section>
  );
}
