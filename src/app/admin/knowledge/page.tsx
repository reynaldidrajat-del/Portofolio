"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Entry = {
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

const emptyForm = {
  sourceKey: "",
  category: "faq",
  title: "",
  language: "id" as Entry["language"],
  content: "",
  keywords: "",
  source: "manual",
  active: true,
};

export default function KnowledgeAdminPage() {
  const [token, setToken] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadEntries(accessToken: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/knowledge", {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Tidak bisa memuat data.");
      setEntries(data.entries);
      setStatus(`${data.entries.length} entri dimuat dari PostgreSQL.`);
      setToken(accessToken);
      sessionStorage.setItem("knowledge-admin-token", accessToken);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Tidak bisa menghubungi database.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("knowledge-admin-token");
    if (saved) {
      // Loading a saved admin token also updates the UI after the asynchronous request resolves.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void loadEntries(saved);
    }
  }, []);

  const visibleEntries = useMemo(() => {
    const value = search.toLowerCase().trim();
    if (!value) return entries;
    return entries.filter((entry) => `${entry.category} ${entry.title} ${entry.content} ${entry.keywords.join(" ")}`.toLowerCase().includes(value));
  }, [entries, search]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/admin/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...form,
          keywords: form.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Entri tidak tersimpan.");
      setForm(emptyForm);
      setStatus("Entri basis pengetahuan tersimpan.");
      await loadEntries(token);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Entri tidak tersimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function syncCv() {
    if (!token) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "sync-cv" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Data CV belum tersinkron.");
      setStatus(`${data.synced} entri dari CV disinkronkan.`);
      await loadEntries(token);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Data CV belum tersinkron.");
    } finally {
      setBusy(false);
    }
  }

  async function syncLinkedIn() {
    if (!token) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "sync-linkedin" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Data LinkedIn belum tersinkron.");
      setStatus(`${data.synced} entri dari LinkedIn disinkronkan.`);
      await loadEntries(token);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Data LinkedIn belum tersinkron.");
    } finally {
      setBusy(false);
    }
  }

  function edit(entry: Entry) {
    setForm({
      sourceKey: entry.source_key,
      category: entry.category,
      title: entry.title,
      language: entry.language,
      content: entry.content,
      keywords: entry.keywords.join(", "),
      source: entry.source,
      active: entry.active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function logout() {
    sessionStorage.removeItem("knowledge-admin-token");
    setToken("");
    setTokenInput("");
    setEntries([]);
    setStatus("Token admin dihapus dari sesi browser.");
  }

  return (
    <main id="main" tabIndex={-1} className="knowledge-admin">
      <header className="knowledge-admin-header">
        <div>
          <p className="knowledge-admin-eyebrow">PORTFOLIO AI · LOCAL ADMIN</p>
          <h1>Basis pengetahuan</h1>
          <p>Kelola fakta terkurasi yang dipakai asisten portofolio. Perubahan berlaku untuk pertanyaan berikutnya.</p>
        </div>
        {token && <button type="button" className="knowledge-secondary" onClick={logout}>Keluar</button>}
      </header>

      {!token ? (
        <form className="knowledge-login" onSubmit={(event) => { event.preventDefault(); void loadEntries(tokenInput); }}>
          <label htmlFor="knowledge-token">Token admin dari `.env.local`</label>
          <input id="knowledge-token" type="password" autoComplete="current-password" value={tokenInput} onChange={(event) => setTokenInput(event.target.value)} required />
          <button type="submit" disabled={!tokenInput || busy}>{busy ? "Menghubungkan…" : "Buka pengelola"}</button>
        </form>
      ) : (
        <div className="knowledge-admin-grid">
          <section className="knowledge-editor">
            <h2>{form.sourceKey ? "Edit entri" : "Tambah entri"}</h2>
            <form onSubmit={save}>
              <div className="knowledge-form-row">
                <label>Kategori<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} maxLength={40} required /></label>
                <label>Bahasa<select value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value as Entry["language"] })}><option value="id">Indonesia</option><option value="en">English</option><option value="both">Keduanya</option></select></label>
              </div>
              <label>Judul<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={200} required /></label>
              <label>Isi pengetahuan<textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} maxLength={10000} rows={7} required /></label>
              <label>Kata kunci, pisahkan dengan koma<input value={form.keywords} onChange={(event) => setForm({ ...form, keywords: event.target.value })} placeholder="contoh: proyek, LMS, HRIS" /></label>
              <label>Sumber<input value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })} maxLength={300} /></label>
              <label className="knowledge-active"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Aktif untuk jawaban AI</label>
              <div className="knowledge-actions"><button type="submit" disabled={busy}>{busy ? "Menyimpan…" : "Simpan"}</button><button type="button" className="knowledge-secondary" onClick={() => setForm(emptyForm)}>Bersihkan</button></div>
            </form>
            {status && <p className="knowledge-status" role="status">{status}</p>}
          </section>

          <section className="knowledge-list">
            <div className="knowledge-list-heading"><div><h2>Isi database</h2><p>{visibleEntries.length} entri</p><div className="knowledge-actions"><button type="button" className="knowledge-secondary" onClick={() => void syncCv()} disabled={busy}>Sinkronkan data CV</button><button type="button" className="knowledge-secondary" onClick={() => void syncLinkedIn()} disabled={busy}>Sinkronkan LinkedIn</button></div></div><input aria-label="Cari basis pengetahuan" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari entri…" /></div>
            <div className="knowledge-entries">
              {visibleEntries.map((entry) => (
                <article className={`knowledge-entry${entry.active ? "" : " is-inactive"}`} key={entry.source_key}>
                  <div><span className="knowledge-category">{entry.category} · {entry.language}</span><h3>{entry.title}</h3><p>{entry.content}</p><small>{entry.source}{entry.keywords.length ? ` · ${entry.keywords.join(", ")}` : ""}</small></div>
                  <button type="button" className="knowledge-secondary" onClick={() => edit(entry)}>Edit</button>
                </article>
              ))}
              {!visibleEntries.length && <p className="knowledge-empty">Belum ada entri yang cocok.</p>}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
