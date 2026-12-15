"use client";

import Image from "next/image";
import { useT } from "@/lib/i18n";
import Icon from "./Icon";
import styles from "./Portfolio.module.css";

const descriptions = {
  hero: {
    en: "Request approval workspace showing intake, review, clarification, and rollout",
    id: "Ruang kerja persetujuan dengan penerimaan, peninjauan, klarifikasi, dan peluncuran",
  },
  lms: {
    en: "Learning portal with course cards, progress, and certification",
    id: "Portal pembelajaran dengan daftar kursus, progres, dan sertifikasi",
  },
  ekpi: {
    en: "HRIS review screen with individual KPI targets and performance trends",
    id: "Layar evaluasi HRIS dengan target KPI individu dan tren kinerja",
  },
  caddie: {
    en: "Weekly workforce roster with shift coverage and GPS attendance",
    id: "Jadwal tenaga kerja mingguan dengan cakupan shift dan kehadiran GPS",
  },
  land: {
    en: "Land registry with a parcel list, permit statuses, and a map",
    id: "Registri pertanahan dengan daftar bidang, status izin, dan peta",
  },
  property: {
    en: "Property work-order queue and details for a tenant maintenance request",
    id: "Antrean perintah kerja properti dan detail permintaan pemeliharaan penyewa",
  },
  eproc: {
    en: "Tender workspace with vendor bid comparison, approval steps, and audit history",
    id: "Ruang kerja tender dengan perbandingan penawaran, langkah persetujuan, dan riwayat audit",
  },
  about: {
    en: "Analyst toolkit grouping delivery methods and enterprise tools",
    id: "Perangkat analis yang mengelompokkan metode delivery dan alat enterprise",
  },
  experience: {
    en: "Career timeline alongside education and selected certifications",
    id: "Linimasa karier di samping pendidikan dan sertifikasi pilihan",
  },
  contact: {
    en: "Collaboration inquiry composer and professional contact channels",
    id: "Penyusun pesan kolaborasi dan pilihan kanal kontak profesional",
  },
};

export type PortfolioImageName = keyof typeof descriptions;

export default function PortfolioImage({ name }: { name: PortfolioImageName }) {
  const t = useT();
  const isHero = name === "hero";
  const source = "/portfolio-ui/" + name + ".webp";
  const description = t(descriptions[name]);
  const fullSize = t({ en: "View full size", id: "Lihat ukuran penuh" });

  return (
    <figure className={styles.interfacePreview}>
      <Image
        src={source}
        alt={description}
        width={1400}
        height={875}
        unoptimized
        loading={isHero ? "eager" : "lazy"}
        fetchPriority={isHero ? "high" : undefined}
      />
      <figcaption>
        <span>{t({ en: "Interface concept", id: "Konsep antarmuka" })}</span>
        <a href={source} target="_blank" rel="noopener noreferrer" aria-label={fullSize + " · " + description}>
          {fullSize} <Icon name="external" size="sm" />
        </a>
      </figcaption>
    </figure>
  );
}
