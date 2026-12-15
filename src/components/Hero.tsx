"use client";

import { hero, profile } from "@/lib/data";
import { useT } from "@/lib/i18n";
import Icon from "./Icon";
import PortfolioImage from "./PortfolioImage";
import styles from "./Portfolio.module.css";

export default function Hero() {
  const t = useT();

  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-name">
      <div className={styles.wrapper}>
        <div className={styles.heroLayout}>
          <div className={styles.heroIntro}>
            <p className={styles.kicker}>{t({ en: "System & Business Analyst", id: "Analis Sistem & Bisnis" })}</p>
            <h1 id="hero-name" className={styles.heroName}>Reynaldi <em>Drajat.</em></h1>
            <p className={styles.heroLede}>
              {t({
                en: "I turn business requirements into enterprise systems, from the first process map to rollout.",
                id: "Saya menerjemahkan kebutuhan bisnis menjadi sistem enterprise, dari peta proses awal hingga peluncuran.",
              })}
            </p>
            <div className={styles.heroActions}>
              <a href="#work" className={styles.buttonPrimary}>
                {t(hero.cta)} <Icon name="arrow-right" size="sm" />
              </a>
              <a href={profile.cv} download className={styles.buttonSecondary}>
                {t({ en: "Download CV", id: "Unduh CV" })} <Icon name="download" size="sm" />
              </a>
            </div>
          </div>

          <PortfolioImage name="hero" />
        </div>

        <div className={styles.heroFooter}>
          <span>{t(profile.location)}</span>
          <span>{t({ en: "Assistant Manager · Business Analyst", id: "Asisten Manajer · Analis Bisnis" })}</span>
        </div>
      </div>
    </section>
  );
}
