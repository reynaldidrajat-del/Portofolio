import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { Pool, type QueryResultRow } from "pg";
import {
  about,
  certifications,
  education,
  experiences,
  hero,
  profile,
  projects,
} from "@/lib/data";

export type KnowledgeEntry = {
  id: string;
  source_key: string;
  category: string;
  title: string;
  language: "en" | "id" | "both";
  content: string;
  keywords: string[];
  source: string;
  active: boolean;
  updated_at: string;
};

export const CV_KNOWLEDGE_SOURCE = "Reynaldi_Drajat_Ageng_Perwira_ATS_CV_2026.pdf";
export const LINKEDIN_KNOWLEDGE_SOURCE = "LinkedIn profile: https://www.linkedin.com/in/reynaldidrajat/";

type KnowledgeRuntime = typeof globalThis & {
  __portfolioKnowledgePool?: Pool;
  __portfolioKnowledgeReady?: Promise<void>;
};

const runtime = globalThis as KnowledgeRuntime;

function getDatabaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured");
  return url;
}

function usesNeon(connectionString: string) {
  return new URL(connectionString).hostname.endsWith(".neon.tech");
}

function getPool(connectionString: string) {
  runtime.__portfolioKnowledgePool ??= new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
  });
  return runtime.__portfolioKnowledgePool;
}

async function queryKnowledge<Row extends QueryResultRow>(text: string, values: unknown[]) {
  const connectionString = getDatabaseUrl();
  if (usesNeon(connectionString)) {
    // HTTP queries avoid carrying a database socket from one Worker request to the next.
    return (await neon(connectionString).query(text, values)) as Row[];
  }
  return (await getPool(connectionString).query<Row>(text, values)).rows;
}

function seedEntries() {
  const entries: Omit<KnowledgeEntry, "id" | "updated_at">[] = [];
  const bilingual = (
    key: string,
    category: string,
    title: string,
    content: { en: string; id: string },
    keywords: string[] = [],
    source = "Portfolio site content",
  ) => {
    entries.push(
      { source_key: `${key}:en`, category, title, language: "en", content: content.en, keywords, source, active: true },
      { source_key: `${key}:id`, category, title, language: "id", content: content.id, keywords, source, active: true },
    );
  };

  bilingual("profile:summary", "profile", "Professional summary", {
    en: `${profile.name} is an Assistant Manager and Business Analyst based in ${profile.location.en}. ${about.lines.en.join(" ")} Focus areas: ${hero.roles.en.join(", ")}.`,
    id: `${profile.name} adalah Assistant Manager dan Business Analyst di ${profile.location.id}. ${about.lines.id.join(" ")} Fokus peran: ${hero.roles.id.join(", ")}.`,
  }, ["career", "background", "karier", "latar belakang", "reynaldi", "rey"]);

  bilingual("skills:overview", "skill", "Technical and business skills", {
    en: `Skills and tools: ${hero.roles.en.join(", ")}, ${["requirements analysis", "BRD", "process mapping", "solution architecture", "SDLC", "SQL", "Tableau", "Python", "Agile", "UAT", "SAP SD", "HRIS", "LMS"].join(", ")}.`,
    id: `Keahlian dan tools: ${hero.roles.id.join(", ")}, ${["requirements analysis", "BRD", "process mapping", "solution architecture", "SDLC", "SQL", "Tableau", "Python", "Agile", "UAT", "SAP SD", "HRIS", "LMS"].join(", ")}.`,
  }, ["skills", "keahlian", "tools", "tech stack", "teknologi"]);

  for (const project of projects) {
    bilingual(`project:${project.slug}`, "project", project.title, {
      en: `${project.tagline.en} ${project.description.en} Technologies and topics: ${project.tags.join(", ")}.`,
      id: `${project.tagline.id} ${project.description.id} Teknologi dan topik: ${project.tags.join(", ")}.`,
    }, [project.slug, ...project.tags]);
  }

  experiences.forEach((experience, index) => {
    bilingual(`experience:${index}`, "experience", experience.company, {
      en: `${experience.role.en} at ${experience.company}, ${experience.period}${experience.current ? " (current role)" : ""}.`,
      id: `${experience.role.id} di ${experience.company}, ${experience.period}${experience.current ? " (posisi saat ini)" : ""}.`,
    }, [experience.company, experience.role.en, experience.period]);
  });

  bilingual("education:its", "education", education.school, {
    en: `${education.degree.en}, ${education.school}, ${education.period}. ${education.detail.en}.`,
    id: `${education.degree.id}, ${education.school}, ${education.period}. ${education.detail.id}.`,
  }, ["education", "pendidikan", "degree", "kuliah", "thesis", "skripsi", "school", "schooling", "sekolah", "kampus", "university", "universitas", "studi", "menempuh", "where did he study", "rey", "its"]);

  bilingual("certifications:list", "certification", "Certifications", {
    en: `Certifications and assessments: ${certifications.join(", ")}.`,
    id: `Sertifikasi dan asesmen: ${certifications.join(", ")}.`,
  }, ["certification", "sertifikasi", "EF SET", "Google Data Analytics", "SAP"]);

  bilingual("contact:professional", "contact", "Professional contact", {
    en: `Email: ${profile.email}. LinkedIn: ${profile.linkedin}. GitHub: ${profile.github}. Location: ${profile.location.en}.`,
    id: `Email: ${profile.email}. LinkedIn: ${profile.linkedin}. GitHub: ${profile.github}. Lokasi: ${profile.location.id}.`,
  }, ["contact", "kontak", "email", "hire", "recruitment", "rekrutmen", "linkedin", "github"]);

  const cvSource = CV_KNOWLEDGE_SOURCE;
  const override = (key: string, en: string, id: string) => {
    for (const language of ["en", "id"] as const) {
      const entry = entries.find((candidate) => candidate.source_key === `${key}:${language}`);
      if (entry) {
        entry.content = language === "en" ? en : id;
        entry.source = cvSource;
      }
    }
  };

  override(
    "profile:summary",
    `${profile.name} is an Assistant Manager and Business Analyst with more than three years of experience managing enterprise application lifecycles across property management, human resources, learning, workforce, land acquisition, and asset management. He aligns business stakeholders and technical teams from requirements elicitation and process mapping through solution architecture, BRD development, system design, testing, deployment, support, and continuous improvement.`,
    `${profile.name} adalah Assistant Manager dan Business Analyst dengan pengalaman lebih dari tiga tahun mengelola siklus aplikasi enterprise di bidang properti, SDM, pembelajaran, workforce, pengadaan lahan, dan pengelolaan aset. Ia menyelaraskan kebutuhan pemangku kepentingan bisnis dan tim teknis, mulai dari penggalian kebutuhan dan pemetaan proses hingga arsitektur solusi, BRD, desain sistem, pengujian, deployment, dukungan operasional, dan perbaikan berkelanjutan.`,
  );
  override(
    "skills:overview",
    "Business analysis and delivery: requirements elicitation, process mapping, BRD development, system-flow design, solution architecture, stakeholder coordination, project lifecycle management, SDLC, Agile, Waterfall, testing, deployment, and post-implementation support. Enterprise systems: SAP SD, property management, HRIS, LMS, workforce, land acquisition, and asset management. Data: SQL, Tableau, Talend, OLAP, Python, Excel, dashboards, analysis, and reporting.",
    "Analisis dan delivery bisnis: penggalian kebutuhan, pemetaan proses, penyusunan BRD, desain alur sistem, arsitektur solusi, koordinasi stakeholder, manajemen siklus proyek, SDLC, Agile, Waterfall, testing, deployment, dan dukungan pasca-implementasi. Sistem enterprise: SAP SD, property management, HRIS, LMS, workforce, pengadaan lahan, dan pengelolaan aset. Data: SQL, Tableau, Talend, OLAP, Python, Excel, dashboard, analisis, dan pelaporan.",
  );
  override(
    "experience:0",
    "Assistant Manager at PT. Modernland Realty, Tbk, Jakarta, Jul 2026-Present. Leads enterprise application initiatives across property management, HR, learning, workforce, land acquisition, and corporate asset management, coordinating business owners, users, and technical teams.",
    "Assistant Manager di PT. Modernland Realty, Tbk, Jakarta, Jul 2026-sekarang. Memimpin inisiatif aplikasi enterprise untuk property management, HR, learning, workforce, pengadaan lahan, dan aset perusahaan, serta mengoordinasikan pemilik proses, pengguna, dan tim teknis.",
  );
  override(
    "experience:1",
    "System Analyst (Management Trainee) at PT. Modernland Realty, Tbk, Jakarta, Jul 2023-Jul 2026. Supported property-management systems, databases, and sales portals; produced process maps, system flows, solution architecture, and BRDs; and managed SDLC delivery through testing, deployment, and post-implementation improvements.",
    "System Analyst (Management Trainee) di PT. Modernland Realty, Tbk, Jakarta, Jul 2023-Jul 2026. Mendukung property management system, database, dan sales portal; menyusun peta proses, alur sistem, arsitektur solusi, dan BRD; serta mengelola delivery SDLC hingga testing, deployment, dan perbaikan pasca-implementasi.",
  );
  override(
    "experience:2",
    "Wilmar Consultancy Services, Jakarta, 2023. Business Process Analyst (Mar-Jul 2023): analyzed workflows and requirements for an internal weighbridge and logistics system project for Wilmar International. SAP SD Associate Analyst (Jan-Jul 2023): supported inquiry, quotation, sales order, transfer posting, process integration, data migration, and project documentation.",
    "Wilmar Consultancy Services, Jakarta, 2023. Business Process Analyst (Mar-Jul 2023): menganalisis alur kerja dan kebutuhan proyek sistem weighbridge dan logistik internal Wilmar International. SAP SD Associate Analyst (Jan-Jul 2023): mendukung inquiry, quotation, sales order, transfer posting, integrasi proses, migrasi data, dan dokumentasi proyek.",
  );
  override(
    "experience:3",
    "Data Analyst at the Center for Entrepreneurship, Change and Third Sector (CECT), Trisakti University, Jakarta, Jun-Sep 2021. Produced dashboards, insights, and recommendations for CSR implementation in Madura, Tuban, Gresik, and Probolinggo and evaluated CSR outcomes.",
    "Data Analyst di Center for Entrepreneurship, Change and Third Sector (CECT), Trisakti University, Jakarta, Jun-Sep 2021. Membuat dashboard, insight, dan rekomendasi untuk pelaksanaan CSR di Madura, Tuban, Gresik, dan Probolinggo serta mengevaluasi hasil program CSR.",
  );
  override(
    "education:its",
    "Bachelor of Information Systems at Institut Teknologi Sepuluh Nopember (ITS), Surabaya, Aug 2018-Sep 2022; cumulative GPA 3.58/4.00. Undergraduate thesis applied the FP-Growth algorithm to develop product-promotion strategies for the AI Boba MSME.",
    "Sarjana Sistem Informasi di Institut Teknologi Sepuluh Nopember (ITS), Surabaya, Agu 2018-Sep 2022; IPK 3,58/4,00. Skripsi menerapkan algoritma FP-Growth untuk mengembangkan strategi promosi produk bagi UMKM AI Boba.",
  );
  override(
    "project:lms",
    "Led requirements gathering, solution design, implementation, deployment, system enhancement, and user-experience improvement for a Learning Management System; coordinated business stakeholders and technical teams through delivery and post-implementation improvement.",
    "Memimpin penggalian kebutuhan, desain solusi, implementasi, deployment, peningkatan sistem, dan perbaikan user experience pada Learning Management System; mengoordinasikan stakeholder bisnis dan tim teknis selama delivery dan perbaikan pasca-implementasi.",
  );
  override(
    "project:ekpi",
    "Managed development and integration of the E-KPI solution within the HRIS environment, including analysis, system design, testing, deployment, stakeholder coordination, and continuous improvement for employee-performance monitoring and decision support.",
    "Mengelola pengembangan dan integrasi solusi E-KPI dalam lingkungan HRIS, termasuk analisis, desain sistem, testing, deployment, koordinasi stakeholder, dan perbaikan berkelanjutan untuk pemantauan kinerja karyawan dan dukungan keputusan.",
  );
  override(
    "project:caddie",
    "Managed a workforce solution covering attendance tracking, scheduling, resource allocation, and operational reporting to improve workforce visibility, operational control, and service delivery.",
    "Mengelola solusi workforce yang mencakup pelacakan kehadiran, penjadwalan, alokasi sumber daya, dan pelaporan operasional untuk meningkatkan visibilitas tenaga kerja, kontrol operasional, dan layanan.",
  );
  override(
    "project:land",
    "Led process mapping and system development from land acquisition and documentation through asset recognition. Designed workflows for asset movement control, utilization monitoring, land-use mapping, and consolidated data visibility.",
    "Memimpin pemetaan proses dan pengembangan sistem dari pengadaan serta dokumentasi lahan hingga pengakuan aset. Merancang alur kontrol perpindahan aset, pemantauan pemanfaatan, pemetaan penggunaan lahan, dan visibilitas data terpusat.",
  );
  override(
    "project:property",
    "Coordinated production support, issue resolution, user assistance, and system enhancements across Property Management Systems, databases, and sales portals, with focus on reliability, data accuracy, performance, and availability.",
    "Mengoordinasikan dukungan produksi, penyelesaian masalah, bantuan pengguna, dan peningkatan Property Management Systems, database, serta sales portal dengan fokus pada keandalan, akurasi data, kinerja, dan ketersediaan.",
  );
  override(
    "certifications:list",
    "Certifications and training: EF SET English Certificate 72/100 (C2 Proficient); SQL Advanced, Intermediate, and Basic certificates; Google Data Analytics Professional Certificate (Coursera, Sep 2022); Project Management training; ISO 27001 basic IT Governance training; Introduction to SAP S/4HANA (ITS Information Systems Department, 2020).",
    "Sertifikasi dan pelatihan: EF SET English Certificate 72/100 (C2 Proficient); sertifikat SQL tingkat Advanced, Intermediate, dan Basic; Google Data Analytics Professional Certificate (Coursera, Sep 2022); pelatihan Project Management; pelatihan dasar ISO 27001 untuk IT Governance; Introduction to SAP S/4HANA (Departemen Sistem Informasi ITS, 2020).",
  );

  bilingual("language:proficiency", "language", "Language proficiency", {
    en: "Indonesian: native. English: EF SET 72/100, C2 Proficient.",
    id: "Bahasa Indonesia: native. Bahasa Inggris: EF SET 72/100, C2 Proficient.",
  }, ["language", "bahasa", "English", "Indonesia", "EF SET", "C2"], cvSource);
  bilingual("project:weighbridge", "project", "Weighbridge and Logistics System", {
    en: "Internal Wilmar International project. Analyzed operational workflows and business requirements for a weighbridge and logistics system, supporting process and system improvements.",
    id: "Proyek internal Wilmar International. Menganalisis alur operasional dan kebutuhan bisnis untuk sistem weighbridge dan logistik, serta mendukung perbaikan proses dan sistem.",
  }, ["Wilmar", "weighbridge", "logistics", "logistik"], cvSource);

  const linkedinSource = LINKEDIN_KNOWLEDGE_SOURCE;
  bilingual("linkedin:about", "profile", "Professional profile (LinkedIn)", {
    en: "My LinkedIn profile describes me as a structured Information Systems professional with experience in data analysis, business development documentation, business intelligence, and data visualization. My interests include Data Analyst, Business Analyst, and Business Development work. I am based in Surabaya, Indonesia.",
    id: "Di profil LinkedIn, saya menggambarkan diri sebagai profesional Sistem Informasi yang terstruktur dengan pengalaman analisis data, dokumentasi business development, business intelligence, dan visualisasi data. Minat saya mencakup pekerjaan Data Analyst, Business Analyst, dan Business Development. Saya berdomisili di Surabaya, Indonesia.",
  }, ["linkedin", "about", "summary", "tentang", "profil", "background", "latar belakang", "surabaya", "business intelligence", "data visualization"] , linkedinSource);
  bilingual("linkedin:modernland-assistant-manager", "experience", "Assistant Manager at PT. Modernland Realty (LinkedIn)", {
    en: "My LinkedIn profile lists me as Assistant Manager at PT. Modernland Realty, Tbk, in Jakarta, from Jul 2026 to the present. The role covers the full enterprise-project lifecycle: business requirements, process mapping, solution architecture and system design, testing, deployment, and post-implementation enhancement. The profile highlights enterprise applications for property management, human resources, learning, workforce, and asset management.",
    id: "Profil LinkedIn saya mencantumkan posisi Assistant Manager di PT. Modernland Realty, Tbk, Jakarta, sejak Jul 2026 hingga sekarang. Cakupan perannya meliputi siklus proyek enterprise: kebutuhan bisnis, pemetaan proses, arsitektur solusi dan desain sistem, pengujian, deployment, serta peningkatan pasca-implementasi. Profil tersebut menyoroti aplikasi enterprise untuk property management, sumber daya manusia, learning, workforce, dan pengelolaan aset.",
  }, ["linkedin", "modernland", "assistant manager", "property", "hr", "human resources", "lms", "workforce", "asset management", "jakarta"] , linkedinSource);
  bilingual("linkedin:modernland-system-analyst", "experience", "System Analyst at PT. Modernland Realty (LinkedIn)", {
    en: "My LinkedIn profile lists a System Analyst role at PT. Modernland Realty, Tbk, from Oct 2023 to Jul 2026. Responsibilities included supporting property-management systems, databases, and sales portals; mapping processes and system flows; designing solution architecture and BRDs; and leading delivery of an LMS, E-KPI/HRIS, caddie attendance, and land-acquisition and asset-management systems through requirements, design, testing, deployment, and improvement.",
    id: "Profil LinkedIn saya mencantumkan posisi System Analyst di PT. Modernland Realty, Tbk, dari Okt 2023 sampai Jul 2026. Tanggung jawabnya mencakup dukungan untuk property management system, database, dan sales portal; pemetaan proses dan alur sistem; desain arsitektur solusi dan BRD; serta memimpin delivery LMS, E-KPI/HRIS, absensi caddie, dan sistem pengadaan lahan serta pengelolaan aset dari kebutuhan, desain, pengujian, deployment, hingga peningkatan.",
  }, ["linkedin", "modernland", "system analyst", "business analyst", "brd", "process mapping", "solution architecture", "lms", "e-kpi", "hris", "caddie", "land acquisition", "asset management", "okt 2023", "jul 2026"] , linkedinSource);
  bilingual("linkedin:wilmar", "experience", "Wilmar Consultancy Services (LinkedIn)", {
    en: "My LinkedIn profile lists Business Process Analyst at Wilmar Consultancy Services from Mar to Jul 2023, assigned to an internal weighbridge and logistics system project at Wilmar International. It also lists SAP SD Associate Analyst from Jan to Jul 2023.",
    id: "Profil LinkedIn saya mencantumkan posisi Business Process Analyst di Wilmar Consultancy Services dari Mar sampai Jul 2023, dengan penugasan pada proyek internal sistem weighbridge dan logistik di Wilmar International. Profil itu juga mencantumkan posisi SAP SD Associate Analyst dari Jan sampai Jul 2023.",
  }, ["linkedin", "wilmar", "business process analyst", "weighbridge", "logistics", "logistik", "sap sd", "2023"] , linkedinSource);
  bilingual("linkedin:cect", "experience", "Data Analyst at CECT Trisakti (LinkedIn)", {
    en: "My LinkedIn profile lists a Data Analyst internship at the Center for Entrepreneurship, Change and Third Sector (CECT), Trisakti University, from Jun to Sep 2021. I generated insights, dashboards, and recommendations for CSR activities in Madura, Tuban, Gresik, and Probolinggo; evaluated program impact; and helped align community interests with company goals.",
    id: "Profil LinkedIn saya mencantumkan magang Data Analyst di Center for Entrepreneurship, Change and Third Sector (CECT), Trisakti University, dari Jun sampai Sep 2021. Saya membuat insight, dashboard, dan rekomendasi untuk kegiatan CSR di Madura, Tuban, Gresik, dan Probolinggo; mengevaluasi dampak program; serta membantu menyelaraskan kepentingan masyarakat dengan tujuan perusahaan.",
  }, ["linkedin", "cect", "trisakti", "data analyst", "csr", "dashboard", "madura", "tuban", "gresik", "probolinggo", "2021"] , linkedinSource);
  bilingual("linkedin:its-bi-lab", "experience", "Business Intelligence Lab Assistant at ITS (LinkedIn)", {
    en: "My LinkedIn profile lists a part-time Business Intelligence Lab Assistant role at Institut Teknologi Sepuluh Nopember (ITS) from Sep 2020 to Jun 2021. I created learning modules on OLAP, Tableau, and Talend, supported lab sessions and course materials, and evaluated student work and projects.",
    id: "Profil LinkedIn saya mencantumkan posisi paruh waktu Business Intelligence Lab Assistant di Institut Teknologi Sepuluh Nopember (ITS) dari Sep 2020 sampai Jun 2021. Saya membuat modul pembelajaran OLAP, Tableau, dan Talend, mendukung kegiatan laboratorium dan materi kuliah, serta mengevaluasi tugas dan proyek mahasiswa.",
  }, ["linkedin", "its", "business intelligence", "lab assistant", "olap", "tableau", "talend", "asisten laboratorium", "2020", "2021"] , linkedinSource);
  bilingual("linkedin:education", "education", "Education shown on LinkedIn", {
    en: "My LinkedIn profile lists Institut Teknologi Sepuluh Nopember (ITS) as my education institution. For degree, study-period, and GPA details, use the dedicated CV-sourced education entry.",
    id: "Profil LinkedIn saya mencantumkan Institut Teknologi Sepuluh Nopember (ITS) sebagai institusi pendidikan. Untuk detail gelar, periode studi, dan IPK, gunakan entri pendidikan yang bersumber dari CV.",
  }, ["linkedin", "education", "pendidikan", "school", "kampus", "sekolah", "its", "institut teknologi sepuluh nopember", "universitas"] , linkedinSource);

  return entries;
}

function knowledgeSetupQueries() {
  return [
    // Serialize first-time setup across Worker isolates and Node processes.
    { text: "SELECT pg_advisory_xact_lock(hashtext('portfolio_ai.knowledge_entries'))" },
    { text: "CREATE SCHEMA IF NOT EXISTS portfolio_ai" },
    { text: `
      CREATE TABLE IF NOT EXISTS portfolio_ai.knowledge_entries (
        id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        source_key text NOT NULL UNIQUE,
        category varchar(40) NOT NULL,
        title varchar(200) NOT NULL,
        language varchar(8) NOT NULL CHECK (language IN ('en', 'id', 'both')),
        content text NOT NULL,
        keywords text[] NOT NULL DEFAULT '{}',
        source varchar(300) NOT NULL DEFAULT 'manual',
        active boolean NOT NULL DEFAULT true,
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    ` },
    { text: "CREATE INDEX IF NOT EXISTS knowledge_entries_active_language_idx ON portfolio_ai.knowledge_entries (active, language)" },
    {
      text: `INSERT INTO portfolio_ai.knowledge_entries (source_key, category, title, language, content, keywords, source, active)
        SELECT source_key, category, title, language, content, keywords, source, active
        FROM jsonb_to_recordset($1::jsonb) AS entry (
          source_key text, category text, title text, language text, content text,
          keywords text[], source text, active boolean
        )
        ON CONFLICT (source_key) DO NOTHING`,
      values: [JSON.stringify(seedEntries())],
    },
  ];
}

async function initializeLocalKnowledgeStore(connectionString: string) {
  const client = await getPool(connectionString).connect();
  try {
    await client.query("BEGIN");
    for (const { text, values } of knowledgeSetupQueries()) {
      await client.query(text, values);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

let neonKnowledgeReady = false;

export async function ensureKnowledgeStore() {
  const connectionString = getDatabaseUrl();
  if (usesNeon(connectionString)) {
    if (!neonKnowledgeReady) {
      const sql = neon(connectionString);
      await sql.transaction(knowledgeSetupQueries().map(({ text, values }) => sql.query(text, values)));
      neonKnowledgeReady = true;
    }
    return;
  }

  runtime.__portfolioKnowledgeReady ??= initializeLocalKnowledgeStore(connectionString).catch((error) => {
    runtime.__portfolioKnowledgeReady = undefined;
    throw error;
  });
  return runtime.__portfolioKnowledgeReady;
}

export async function syncCvKnowledge() {
  await ensureKnowledgeStore();
  const cvEntries = seedEntries().filter((entry) => entry.source === CV_KNOWLEDGE_SOURCE);
  for (const entry of cvEntries) {
    await queryKnowledge(
      `INSERT INTO portfolio_ai.knowledge_entries (source_key, category, title, language, content, keywords, source, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (source_key) DO UPDATE SET category = EXCLUDED.category, title = EXCLUDED.title,
         language = EXCLUDED.language, content = EXCLUDED.content, keywords = EXCLUDED.keywords,
         source = EXCLUDED.source, active = EXCLUDED.active, updated_at = now()`,
      [entry.source_key, entry.category, entry.title, entry.language, entry.content, entry.keywords, entry.source, entry.active],
    );
  }
  return cvEntries.length;
}

export async function syncLinkedInKnowledge() {
  await ensureKnowledgeStore();
  const linkedinEntries = seedEntries().filter((entry) => entry.source === LINKEDIN_KNOWLEDGE_SOURCE);
  for (const entry of linkedinEntries) {
    await queryKnowledge(
      `INSERT INTO portfolio_ai.knowledge_entries (source_key, category, title, language, content, keywords, source, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (source_key) DO UPDATE SET category = EXCLUDED.category, title = EXCLUDED.title,
         language = EXCLUDED.language, content = EXCLUDED.content, keywords = EXCLUDED.keywords,
         source = EXCLUDED.source, active = EXCLUDED.active, updated_at = now()`,
      [entry.source_key, entry.category, entry.title, entry.language, entry.content, entry.keywords, entry.source, entry.active],
    );
  }
  return linkedinEntries.length;
}

export async function searchKnowledge(query: string, language: "en" | "id", limit = 8) {
  await ensureKnowledgeStore();
  const stopWords = new Set(["yang", "dan", "atau", "untuk", "dengan", "dari", "pada", "apa", "saja", "the", "and", "for", "with", "what", "how", "about", "tell", "please", "could", "you"]);
  const terms = [...new Set((query.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter((term) => !stopWords.has(term)))].slice(0, 12);
  return queryKnowledge<KnowledgeEntry & { score: number }>(
    `SELECT id::text, source_key, category, title, language, content, keywords, source, active, updated_at,
      CASE WHEN cardinality($1::text[]) = 0 THEN 1 ELSE (
        SELECT count(*)::int FROM unnest($1::text[]) AS tokens(term)
        WHERE concat_ws(' ', e.category, e.title, e.content, array_to_string(e.keywords, ' ')) ILIKE '%' || term || '%'
      ) END AS score
     FROM portfolio_ai.knowledge_entries e
     WHERE active = true AND language IN ($2, 'both')
       AND (cardinality($1::text[]) = 0 OR EXISTS (
         SELECT 1 FROM unnest($1::text[]) AS tokens(term)
         WHERE concat_ws(' ', e.category, e.title, e.content, array_to_string(e.keywords, ' ')) ILIKE '%' || term || '%'
       ))
     ORDER BY score DESC, category, title
     LIMIT $3`,
    [terms, language, Math.max(1, Math.min(limit, 12))],
  );
}

export async function listKnowledgeEntries(search = "") {
  await ensureKnowledgeStore();
  return queryKnowledge<KnowledgeEntry>(
    `SELECT id::text, source_key, category, title, language, content, keywords, source, active, updated_at
     FROM portfolio_ai.knowledge_entries
     WHERE $1 = '' OR concat_ws(' ', category, title, content, array_to_string(keywords, ' ')) ILIKE '%' || $1 || '%'
     ORDER BY category, title, language
     LIMIT 500`,
    [search.slice(0, 100)],
  );
}

export async function saveKnowledgeEntry(input: {
  sourceKey?: string;
  category: string;
  title: string;
  language: "en" | "id" | "both";
  content: string;
  keywords: string[];
  source: string;
  active: boolean;
}) {
  await ensureKnowledgeStore();
  const sourceKey = input.sourceKey || `manual:${randomUUID()}`;
  const [entry] = await queryKnowledge<KnowledgeEntry>(
    `INSERT INTO portfolio_ai.knowledge_entries (source_key, category, title, language, content, keywords, source, active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (source_key) DO UPDATE SET category = EXCLUDED.category, title = EXCLUDED.title,
       language = EXCLUDED.language, content = EXCLUDED.content, keywords = EXCLUDED.keywords,
       source = EXCLUDED.source, active = EXCLUDED.active, updated_at = now()
     RETURNING id::text, source_key, category, title, language, content, keywords, source, active, updated_at`,
    [sourceKey, input.category, input.title, input.language, input.content, input.keywords, input.source, input.active],
  );
  return entry;
}
