import { about, certifications, education, experiences, marquee, profile, projects, type Locale } from "./data";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const indonesian = /\b(apa|apakah|siapa|bagaimana|gimana|berapa|sebutkan|ceritakan|jelaskan|jelasin|contohnya|tolong|kamu|anda|beliau|tentang|proyek|keahlian|pengalaman|pendidikan|kuliah|hubungi|kontak|terima kasih|halo|tes|cek|coba)\b/i;
const english = /\b(what|which|how|where|who|when|tell|show|could|can|you|his|he|introduce|hello|hi|thanks|test|testing)\b/i;
const educationTerms = /\b(education|study|studied|degree|school|college|university|thesis|gpa|pendidikan|kuliah|kampus|skripsi|lulusan|sekolah|universitas|studi|ipk)\b/i;
const indonesianDetail = /^(?:(?:tolong|(?:boleh|bisa)(?: (?:kamu|anda))?) )?(?:(?:jelaskan|jelasin|ceritakan) )?(?:lebih (?:detail|lengkap|lanjut)|(?:apa )?contohnya|ada contoh)(?: lagi| dong)?[.!?]*$/i;
const englishDetail = /^(?:(?:can|could|would) you )?(?:(?:tell me|say) more|(?:explain|elaborate)(?: a bit| more)?|(?:give|show) (?:me )?an example|more details?)(?: please)?[.!?]*$/i;

function asksForMore(text: string) {
  return indonesianDetail.test(text) || englishDetail.test(text);
}

export function replyLocale(messages: ChatMessage[], preferred: Locale): Locale {
  for (const { role, content } of [...messages].reverse()) {
    if (role !== "user") continue;
    if (indonesian.test(content)) return "id";
    if (english.test(content)) return "en";
  }
  return preferred;
}

export function lookupQuestion(messages: ChatMessage[]) {
  const latest = messages.at(-1)!.content.trim();
  // Short references need the prior topic, while standalone questions start a new one.
  if (latest.length <= 100 && (asksForMore(latest) || /\b(that|them|those|it|its|itu|tersebut|tadi)\b/i.test(latest))) {
    const previous = messages.slice(0, -1).findLast((message) =>
      message.role === "user" && !asksForMore(message.content.trim())
    );
    if (previous) return `${latest}\n${previous.content}`;
  }
  return latest;
}

export function quickAnswer(message: string, locale: Locale) {
  const text = message.trim();
  const en = locale === "en";

  if (/^(?:(?:hi|hello|hey|halo|hai)[\s,]+)?(?:(?:ini )?tes|tes chat|test(?:ing)?(?: (?:the )?chat)?|ping|(?:cek|coba) chat|is (?:this|the chat) working|are you (?:there|online))[\s.!?\\]*$/i.test(text)) {
    return {
      mode: "faq",
      reply: en
        ? "The chat is working. Ask me about Reynaldi’s projects, experience, or skills."
        : "Chat ini berfungsi. Silakan tanya tentang proyek, pengalaman, atau keahlian Reynaldi.",
    };
  }

  if (/^(?:hi|hello|hey|halo|hai|selamat (?:pagi|siang|sore|malam))[\s.!?,]*$/i.test(text)) {
    return {
      mode: "faq",
      reply: en
        ? "Hi! Ask me about Reynaldi’s projects, experience, skills, or education."
        : "Halo! Tanyakan tentang proyek, pengalaman, keahlian, atau pendidikan Reynaldi.",
    };
  }

  if (/\b(who are you|what are you|what(?:’s|'s| is) your name|introduce yourself|siapa (?:kamu|anda|ini)|(?:kamu|anda) siapa|perkenalkan diri(?:mu| anda)?)\b/i.test(text)) {
    return {
      mode: "identity",
      reply: en
        ? "I’m Reynaldi’s virtual assistant. I can answer questions about his projects, experience, skills, and education."
        : "Saya asisten virtual Reynaldi. Saya bisa menjawab pertanyaan tentang proyek, pengalaman, keahlian, dan pendidikannya.",
    };
  }

  if (/\b(?:(?:how many|count the|number of|total) (?:featured )?projects?|(?:berapa (?:jumlah )?|jumlah |total )proyek)\b/i.test(text)) {
    const count = projects.length;
    return {
      mode: "faq",
      reply: en ? `The portfolio features ${count} projects.` : `Portofolio ini menampilkan ${count} proyek.`,
    };
  }

  return undefined;
}

const projectAliases: Record<string, RegExp> = {
  lms: /\b(lms|learning management|platform pembelajaran)\b/i,
  ekpi: /\b(e[ -]?kpi|hris)\b/i,
  caddie: /\b(caddie|workforce|attendance|penjadwalan|kehadiran)\b/i,
  land: /\b(land acquisition|asset registry|pengadaan lahan|lahan)\b/i,
  property: /\b(property systems|tenant portals?|sistem properti|portal tenant)\b/i,
  eproc: /\b(e[ -]?proc(?:urement)?|procurement|pengadaan(?!\s+lahan))\b/i,
};

export function portfolioAnswer(question: string, locale: Locale) {
  const en = locale === "en";
  const text = question.toLowerCase();

  if (/\b(contact|email|e-mail|linkedin|hire|hiring|reach|collaborat\w*|hubungi|kontak|rekrut\w*|kolaborasi)\b/i.test(question)) {
    return en
      ? `You can email Reynaldi at ${profile.email} or find his LinkedIn in the Contact section.`
      : `Kirim email ke ${profile.email} atau lihat profil LinkedIn Reynaldi di bagian Kontak.`;
  }

  const matched = projects.filter(({ slug, title }) => text.includes(title.toLowerCase()) || projectAliases[slug]?.test(question));
  if (matched.length === 1) {
    const project = matched[0];
    const summary = project.description[locale].replace(en ? /\b(?:I|My)\b/g : /\bsaya\b/gi, (word) => word === "My" ? "Reynaldi’s" : "Reynaldi");
    return `${project.title}\n${summary}`;
  }
  if (matched.length > 1) {
    return matched.map((project) => `${project.title} · ${project.tagline[locale]}`).join("\n");
  }

  if (/\b(certification\w*|certificates?|sertifikasi|sertifikat)\b/i.test(question)) {
    return en ? `Reynaldi’s portfolio lists ${certifications.join(", ")}.` : `Sertifikasi yang tercantum di portofolio Reynaldi meliputi ${certifications.join(", ")}.`;
  }

  const employer = text.match(/\b(modernland|wilmar|cect|trisakti)\b/)?.[0];
  if (employer && !educationTerms.test(question)) {
    return experiences.filter(({ company }) => company.toLowerCase().includes(employer))
      .map(({ company, role, period }) => `${role[locale]} · ${company} (${period})`).join("\n");
  }

  if (educationTerms.test(question)) {
    return en
      ? `Reynaldi studied Information Systems at ${education.school} (${education.period}). ${education.detail.en}.`
      : `Reynaldi menempuh ${education.degree.id} di ${education.school} (${education.period}). ${education.detail.id}.`;
  }
  if (/\b(skills?|keahlian|kemampuan|tools|teknologi|sql|python|tableau|sdlc|brd|sap|uat|agile)\b/i.test(question)) {
    return en ? `His skills and tools include ${marquee.join(", ")}.` : `Keahlian dan alat yang ia gunakan meliputi ${marquee.join(", ")}.`;
  }
  if (/\b(projects?|proyek|portfolio|portofolio|karya)\b/i.test(question)) {
    const titles = projects.map((project) => project.title).join(", ");
    return en ? `Featured projects include ${titles}. Ask about any of them for more detail.` : `Proyek yang ditampilkan meliputi ${titles}. Tanyakan salah satunya untuk informasi lebih lanjut.`;
  }
  if (/\b(experience|career|background|role|current job|job title|work history|pengalaman|karier|pekerjaan|profil|(?:who is|about|siapa|tentang) reynaldi|(?:where|what) does (?:he|reynaldi) work|where (?:do|did) you work)\b/i.test(question)) {
    return en ? `Reynaldi is an ${about.lines.en.join(" ")}` : `Reynaldi adalah ${about.lines.id.join(" ")}`;
  }

  return undefined;
}

export function portfolioTopics(locale: Locale) {
  return locale === "en"
    ? "I can help with Reynaldi’s projects, skills, experience, education, and professional contact. What would you like to know?"
    : "Saya bisa membantu menjawab tentang proyek, keahlian, pengalaman, pendidikan, dan kontak profesional Reynaldi. Apa yang ingin Anda ketahui?";
}

const commonWords = new Set((
  "about and are but can could did does for from had has have here his how into just more not only our out reynaldi she some than that the their them then there these they this through was were what when where which who will with work would you your " +
  "ada agar akan anda apa atau bagi bisa dan dari dalam dengan dia hal ini itu juga kami kamu karena kepada lebih mereka oleh pada saya saja sebagai seperti serta sudah telah tidak untuk yang"
).split(" "));

function factTerms(text: string) {
  return new Set((text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter((term) => !commonWords.has(term)));
}

// A topical check filters unrelated replies. It does not verify every claim in a model response.
export function sharesPortfolioFacts(reply: string, facts: string[]) {
  const replyTerms = factTerms(reply);
  return facts.some((fact) => {
    let shared = 0;
    for (const term of factTerms(fact)) {
      if (replyTerms.has(term) && ++shared === 2) return true;
    }
    return false;
  });
}
