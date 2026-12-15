"use client";

import { useT } from "@/lib/i18n";

export default function SkipLink() {
  const t = useT();

  return (
    <a
      href="#main"
      className="sr-only bg-[#203fb2] px-5 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:outline-2 focus:outline-offset-2 focus:outline-[#203fb2]"
    >
      {t({ en: "Skip to content", id: "Lewati ke konten" })}
    </a>
  );
}
