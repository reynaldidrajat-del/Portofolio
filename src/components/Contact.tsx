"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { contact, profile, ui } from "@/lib/data";
import Icon from "./Icon";
import PortfolioImage from "./PortfolioImage";
import styles from "./Portfolio.module.css";

async function writeToClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to copying from a selected textarea.
  }

  const field = document.createElement("textarea");
  const focused = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);

  try {
    field.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  }
}

export default function Contact() {
  const t = useT();
  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "error">("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  async function copyEmail() {
    const copied = await writeToClipboard(profile.email);
    setCopyStatus(copied ? "success" : "error");
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopyStatus("idle"), 3000);
  }

  return (
    <section id="contact" className={styles.contact} tabIndex={-1} aria-labelledby="contact-title">
      <div className={styles.wrapper}>
        <div className={styles.contactLayout}>
          <div className={styles.contactCopy}>
            <p className={styles.kicker}>{t({ en: "Contact", id: "Kontak" })}</p>
            <h2 id="contact-title" className={styles.sectionTitle}>{t(contact.heading)}</h2>
            <p>{t(contact.intro)}</p>
            <a className={styles.buttonPrimary} href={"mailto:" + profile.email}>
              {t(contact.cta)} <Icon name="arrow-right" size="sm" />
            </a>
          </div>
          <div className={styles.contactAside}>
            <ul className={styles.contactLinks}>
              <li className={styles.emailRow}>
                <a href={"mailto:" + profile.email}><span>Email</span><strong>{profile.email}</strong></a>
                <button type="button" onClick={copyEmail} aria-label={t(ui.copyEmail)}>
                  <Icon name={copyStatus === "success" ? "check" : "copy"} size="sm" />
                </button>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  <span>LinkedIn</span><Icon name="external" size="sm" />
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer">
                  <span>GitHub</span><Icon name="external" size="sm" />
                </a>
              </li>
              <li>
                <a href={profile.cv} download>
                  <span>{t({ en: "Download CV", id: "Unduh CV" })}</span><Icon name="download" size="sm" />
                </a>
              </li>
            </ul>
            <p className={styles.copyStatus} role="status">
              {copyStatus === "success" && t(ui.copied)}
              {copyStatus === "error" && t({ en: "Could not copy. Select the email address to copy it.", id: "Tidak dapat menyalin. Pilih alamat email untuk menyalinnya." })}
            </p>
            <PortfolioImage name="contact" />
          </div>
        </div>

        <footer className={styles.footer}>
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <a href="#top">{t({ en: "Back to top", id: "Kembali ke atas" })} <Icon name="arrow-right" size="sm" /></a>
        </footer>
      </div>
    </section>
  );
}
