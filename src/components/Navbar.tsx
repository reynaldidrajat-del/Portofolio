"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage, useT } from "@/lib/i18n";
import { nav, profile } from "@/lib/data";
import Icon from "./Icon";
import styles from "./Portfolio.module.css";

const links = [
  { id: "work", label: nav.work },
  { id: "about", label: nav.about },
  { id: "path", label: { en: "Experience", id: "Pengalaman" } },
  { id: "contact", label: nav.contact },
];

export default function Navbar() {
  const { locale, setLocale } = useLanguage();
  const t = useT();
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id));
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id);
      }
    }, { rootMargin: "-25% 0px -70% 0px" });

    for (const section of sections) if (section) observer.observe(section);

    const hero = document.getElementById("top");
    const heroObserver = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) setActive("");
    }, { rootMargin: "-25% 0px -70% 0px" });
    if (hero) heroObserver.observe(hero);

    return () => {
      observer.disconnect();
      heroObserver.disconnect();
    };
  }, []);

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  };

  return (
    <header className={styles.header} onKeyDown={(event) => {
      if (event.key === "Escape" && open) closeMenu(true);
    }}>
      <nav className={styles.navbar} aria-label={t({ en: "Main", id: "Utama" })}>
        <a className={styles.wordmark} href="#top" onClick={() => closeMenu()}>
          <span className={styles.wordmarkIcon} aria-hidden="true">{profile.initials}</span>
          <span>{profile.shortName}</span>
        </a>

        <ul className={styles.primaryNav}>
          {links.map(({ id, label }) => (
            <li key={id}>
              <a href={"#" + id} aria-current={active === id ? "location" : undefined}>{t(label)}</a>
            </li>
          ))}
        </ul>

        <div className={styles.navActions}>
          <div className={styles.language} role="group" aria-label="Language / Bahasa">
            {(["en", "id"] as const).map((language) => (
              <button key={language} type="button" aria-pressed={locale === language}
                aria-label={language === "en" ? "English" : "Bahasa Indonesia"}
                onClick={() => setLocale(language)}>
                {language}
              </button>
            ))}
          </div>
          <a className={styles.navCv} href={profile.cv} download aria-label={t({ en: "Download CV", id: "Unduh CV" })}>
            CV <Icon name="download" size="sm" />
          </a>
          <button
            ref={toggleRef}
            className={styles.navToggle}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t({ en: "Close menu", id: "Tutup menu" }) : t({ en: "Open menu", id: "Buka menu" })}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>

        <ul className={styles.mobileNav} id="mobile-menu" hidden={!open}>
          {links.map(({ id, label }) => (
            <li key={id}>
              <a href={"#" + id} aria-current={active === id ? "location" : undefined}
                onClick={() => {
                  closeMenu();
                  document.getElementById(id)?.focus({ preventScroll: true });
                }}>
                {t(label)} <Icon name="arrow-right" size="sm" />
              </a>
            </li>
          ))}
          <li>
            <a href={profile.cv} download onClick={() => closeMenu(true)}>
              {t({ en: "Download CV", id: "Unduh CV" })} <Icon name="download" size="sm" />
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
