"use client";

import { useT } from "@/lib/i18n";
import { certifications, education, experiences, ui } from "@/lib/data";
import PortfolioImage from "./PortfolioImage";
import styles from "./Portfolio.module.css";

const employers = [...new Set(experiences.map(({ company }) => company))];

export default function Experience() {
  const t = useT();

  return (
    <section id="path" className={styles.experience} tabIndex={-1} aria-labelledby="experience-title">
      <div className={styles.wrapper}>
        <div className={styles.sectionHeader}>
          <h2 id="experience-title" className={styles.sectionTitle}>
            {t({ en: "Experience", id: "Pengalaman" })}<em>.</em>
          </h2>
          <p>{t(ui.pathIntro)}</p>
        </div>
        <div className={styles.experienceLayout}>
          <ol className={styles.employerList}>
            {employers.map((company) => (
              <li key={company}>
                <h3>{company}</h3>
                <ul>
                  {experiences.filter((item) => item.company === company).map(({ role, period, current }) => (
                    <li key={period}>
                      <span>{t(role)}{current && <span className="sr-only"> · {t(ui.current)}</span>}</span>
                      <span>{period}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <aside aria-labelledby="education-title">
            <PortfolioImage name="experience" />
            <div className={styles.education}>
              <h3 id="education-title" className={styles.kicker}>{t(ui.educationLabel)}</h3>
              <p className={styles.school}>{education.school}</p>
              <p>{t(education.degree)} · {education.period}</p>
              <p>{t(education.detail)}</p>
              <h3 className={styles.kicker}>{t(ui.certsLabel)}</h3>
              <ul>{certifications.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
