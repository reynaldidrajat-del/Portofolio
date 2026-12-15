# Integrasi chatbot WhatsApp dengan OpenWA

## Alur

1. Pengguna mengirim pesan teks langsung ke nomor WhatsApp yang terhubung pada session OpenWA.
2. OpenWA mengirim event `message.received` ke `/api/openwa/webhook` di aplikasi portfolio.
3. Route memverifikasi signature HMAC OpenWA, mengabaikan pesan dari akun sendiri, grup, media, dan event selain chat pribadi, lalu meneruskan pesan ke `/api/chat`.
4. Balasan chatbot dikirim kembali melalui OpenWA ke chat asal.

Webhook membalas pesan teks di chat pribadi tanpa prefix khusus. Grup, media, pesan dari akun sendiri, dan event selain pesan masuk diabaikan. Event duplikat tidak dikirim ulang. Pesan yang datang beruntun dalam waktu kurang dari 3 detik diantrekan dan digabung menjadi satu konteks, lalu chatbot memberi satu balasan setelah jeda 3 detik. Batas harian adalah 30 pesan masuk per chat dalam jendela 24 jam; setelah tercapai, bot mengirim satu pesan penutup dan mengabaikan pesan berikutnya sampai jendela batas terlewati.

Chat website memakai batas harian yang sama, dihitung per ID browser dan alamat IP (keduanya di-hash sebelum disimpan). Setelah 30 pesan dalam 24 jam, chatbot menampilkan satu pesan penutup dan menonaktifkan kolom chat di browser tersebut. Instruksi model tentang cakupan portofolio, akurasi fakta, prompt injection, dan bahasa yang ramah dipakai bersama oleh kanal website dan WhatsApp. Penyimpanan batas saat ini berada di memori proses dan akan reset bila aplikasi Next.js dimulai ulang.

## Tindak lanjut prospek via WhatsApp

Widget website menyediakan formulir nomor terpisah dengan persetujuan eksplisit. Endpoint `/api/openwa/lead` menerima nomor Indonesia, mengubah awalan `08` menjadi `628`, membatasi tiga percobaan per IP per jam, dan mengirim satu pesan sapaan melalui OpenWA. Nomor tidak dicatat aplikasi portofolio atau dikirim ke model AI; logika chat menyensor nomor Indonesia jika pengunjung menuliskannya di kotak percakapan. Nomor dikirim ke OpenWA untuk pengiriman dan dapat terlihat di riwayat WhatsApp/OpenWA, hal ini dijelaskan pada kotak persetujuan.

Jika OpenWA gagal, formulir memberi tautan manual ke nomor session OpenWA (jika tersedia), atau email portofolio sebagai cadangan. Opsional: set `PORTFOLIO_WHATSAPP_NUMBER` untuk menentukan tautan `wa.me` manual dan `PORTFOLIO_CONTACT_EMAIL` untuk alamat cadangan.

## Basis pengetahuan chatbot

Chatbot mengambil entri relevan dari PostgreSQL (`DATABASE_URL`) pada setiap pertanyaan sebelum memanggil model. Skema `portfolio_ai.knowledge_entries` dibuat otomatis dan di-seed sekali dari data profil, proyek, skill, pengalaman, pendidikan, sertifikasi, serta kontak publik di situs. CV sumber `Reynaldi_Drajat_Ageng_Perwira_ATS_CV_2026.pdf` dan profil profesional LinkedIn Reynaldi juga disinkronkan ke basis pengetahuan; entri LinkedIn dan CV diberi label sumber masing-masing agar perbedaan tanggal atau jabatan dapat ditinjau. Nomor telepon pribadi dan data sensitif tidak dimasukkan. Kelola isinya melalui `http://localhost:3000/admin/knowledge`; akses API admin hanya diterima dari localhost dan memerlukan `KNOWLEDGE_ADMIN_TOKEN` dari `.env.local`. Tombol sinkron CV dan LinkedIn memperbarui hanya entri dengan sumber tersebut. Data percakapan tidak dipakai untuk training atau disimpan ke knowledge base. File unduhan CV di folder `public/` masih terpisah.

Konteks percakapan disimpan sementara di memori proses Next.js dan hilang ketika server Next.js direstart. Pengiriman balasan memakai idempotency key agar retry webhook tidak mengirim balasan yang sama dua kali. Batas frekuensi juga tersimpan di memori proses, jadi restart akan mengatur ulang penghitungannya.

## Konfigurasi lokal

Rahasia disimpan di `.env.local` (jangan commit):

- `OPENWA_API_URL`
- `OPENWA_SESSION_ID`
- `OPENWA_API_KEY` — API key operator yang dibatasi ke session OpenWA ini
- `OPENWA_WEBHOOK_SECRET` — secret HMAC yang sama dengan konfigurasi webhook OpenWA
- `PORTFOLIO_CHAT_API_URL`

OpenWA mengirim ke `http://host.docker.internal:3000/api/openwa/webhook`; hostname itu diizinkan secara eksplisit melalui `SSRF_ALLOWED_HOSTS`. Port webhook timeout disetel 30 detik agar pemanggilan Gemini punya waktu merespons.

Webhook pada session `testing-wa-blast` memakai filter `kind=individual`, `type=text`, `fromMe=false`, dan `isGroup=false`. Lihat/ubah pengaturan di Dashboard OpenWA > Webhooks. Untuk menghentikan semua balasan tanpa menghapus webhook, set `OPENWA_REPLY_ENABLED=false` di `.env.local` lalu restart Next.js; webhook nonaktif dapat diaktifkan lagi dari Dashboard OpenWA.

## Cara mencoba

Pastikan server Next.js di port 3000 dan container OpenWA aktif, kemudian kirim pesan teks langsung dari ponsel atau akun WhatsApp lain. Contoh: `Apa saja proyek Reynaldi?`. Jangan memakai grup untuk uji ini. Webhook test bawaan OpenWA memeriksa koneksi dan signature, tetapi sengaja tidak memicu balasan WhatsApp.

Untuk berhenti sementara, nonaktifkan webhook pada halaman OpenWA Webhooks. Untuk mencabut akses API, nonaktifkan key `Portfolio AI WhatsApp Bridge` di Dashboard OpenWA > API Keys.
