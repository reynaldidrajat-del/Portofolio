"use client";

import { useT } from "@/lib/i18n";
import { projects, ui, type Project } from "@/lib/data";
import Icon from "./Icon";
import PortfolioImage, { type PortfolioImageName } from "./PortfolioImage";
import styles from "./Portfolio.module.css";

const preview = {
  lms: {
    category: { en: "Enterprise learning", id: "Pembelajaran enterprise" },
    labels: { en: ["Course catalog", "Progress", "Certification"], id: ["Katalog kursus", "Progres", "Sertifikasi"] },
  },
  ekpi: {
    category: { en: "Performance & HR", id: "Kinerja & SDM" },
    labels: { en: ["Targets", "Reviews", "Reporting"], id: ["Target", "Evaluasi", "Pelaporan"] },
  },
  caddie: {
    category: { en: "Field operations", id: "Operasional lapangan" },
    labels: { en: ["Shift schedules", "GPS check-in", "Coverage"], id: ["Jadwal shift", "Check-in GPS", "Cakupan"] },
  },
} as const;

function ProjectTags({ tags }: { tags: string[] }) {
  return (
    <ul className={styles.tags}>
      {tags.map((tag) => <li key={tag}>{tag}</li>)}
    </ul>
  );
}

function FeaturedProject({ project, type, lead = false }: { project: Project; type: keyof typeof preview; lead?: boolean }) {
  const t = useT();

  return (
    <article id={project.slug} className={lead ? styles.projectLead : styles.projectSupport} aria-labelledby={project.slug + "-title"}>
      <PortfolioImage name={type} />
      <div className={styles.projectCopy}>
        <p className={styles.kicker}>{t(preview[type].category)}</p>
        <h3 id={project.slug + "-title"}>{project.title}</h3>
        <p className={styles.projectTagline}>{t(project.tagline)}</p>
        <p>{t(project.description)}</p>
        <p className={styles.projectWorkflow}>{t<readonly string[]>(preview[type].labels).join(" · ")}</p>
        <ProjectTags tags={project.tags} />
      </div>
    </article>
  );
}

const [learning, performance, workforce, ...archive] = projects;
const archiveImages = new Map<string, PortfolioImageName>([
  ["land", "land"],
  ["property", "property"],
  ["eproc", "eproc"],
]);

export default function Projects() {
  const t = useT();

  return (
    <section id="work" className={styles.work} tabIndex={-1} aria-labelledby="work-title">
      <div className={styles.wrapper}>
        <div className={styles.sectionHeader}>
          <h2 id="work-title" className={styles.sectionTitle}>{t(ui.workLabel)}<em>.</em></h2>
          <p>{t({ en: "Six enterprise systems across learning, HR, field operations, property, and procurement.", id: "Enam sistem enterprise untuk pembelajaran, SDM, operasional lapangan, properti, dan pengadaan." })}</p>
        </div>

        <FeaturedProject project={learning} type="lms" lead />
        <div className={styles.projectPair}>
          <FeaturedProject project={performance} type="ekpi" />
          <FeaturedProject project={workforce} type="caddie" />
        </div>

        <div className={styles.archive}>
          <h3>{t({ en: "More systems", id: "Sistem lainnya" })}</h3>
          <div className={styles.archiveGrid}>
            {archive.map((project) => {
              const image = archiveImages.get(project.slug);
              return (
                <article key={project.slug} className={styles.archiveCard} aria-labelledby={project.slug + "-title"}>
                  {image && <PortfolioImage name={image} />}
                  <details className={styles.projectDisclosure}>
                    <summary>
                      <span id={project.slug + "-title"}>{project.title}</span>
                      <span className={styles.archiveTagline}>{t(project.tagline)}</span>
                      <span className={styles.disclosureIcon} aria-hidden="true"><Icon name="chevron-down" /></span>
                    </summary>
                    <div id={project.slug} className={styles.archiveBody}>
                      <p>{t(project.description)}</p>
                      <ProjectTags tags={project.tags} />
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
