"use client";

import { useT } from "@/lib/i18n";
import { about } from "@/lib/data";
import PortfolioImage from "./PortfolioImage";
import styles from "./Portfolio.module.css";

const capabilities = [
  { label: { en: "Discovery & design", id: "Penemuan & desain" }, skills: ["Process Mapping", "BRD", "Solution Architecture"] },
  { label: { en: "Platforms & data", id: "Platform & data" }, skills: ["SAP SD", "HRIS", "LMS", "SQL", "Tableau", "Python"] },
  { label: { en: "Delivery", id: "Delivery" }, skills: ["SDLC", "Agile", "UAT"] },
];

export default function About() {
  const t = useT();

  return (
    <section id="about" className={styles.about} tabIndex={-1} aria-labelledby="about-title">
      <div className={[styles.wrapper, styles.aboutLayout].join(" ")}>
        <div className={styles.aboutCopy}>
          <p className={styles.kicker}>{t(about.heading)}</p>
          <h2 id="about-title" className={styles.sectionTitle}>
            {t({ en: "Analyst who ships systems.", id: "Analis yang menghadirkan sistem." })}
          </h2>
          {t(about.lines).map((line) => <p key={line}>{line}</p>)}
          <ul className={styles.tags}>
            {about.chips.map((credential) => <li key={credential}>{credential}</li>)}
          </ul>
        </div>
        <div className={styles.capabilities}>
          <PortfolioImage name="about" />
          <h3>{t({ en: "Methods & tools", id: "Metode & perangkat" })}</h3>
          <dl>
            {capabilities.map(({ label, skills }) => (
              <div key={label.en}>
                <dt>{t(label)}</dt>
                <dd>{skills.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
