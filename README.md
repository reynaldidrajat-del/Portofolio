# Reynaldi Drajat — Visual Portfolio

Personal portfolio website for **Reynaldi Drajat Ageng Perwira** — Assistant Manager & Business Analyst.

Built with **Next.js 16** (App Router), TypeScript, and Tailwind CSS v4.

## Features

- 🎨 **Editorial design** — Fraunces (serif display) + Inter (body), light theme with colorful per-project accents
- 📸 **Image sliders everywhere** — hero slider + per-project carousels (scroll-snap, swipe, keyboard, dots, autoplay with pause on hover/focus)
- 🌐 **Bilingual EN/ID** — full content toggle, persisted in localStorage
- ⚡ **Scroll-reveal animations** — IntersectionObserver-based, respects `prefers-reduced-motion`
- ♿ **Accessible** — semantic HTML, keyboard navigable, no horizontal overflow

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Portfolio Chatbot

The floating chat widget answers portfolio questions in English or Indonesian. It retrieves relevant facts from the local PostgreSQL knowledge base and sends those facts with the conversation to the configured OpenAI-compatible model provider. Provider and database credentials stay in `.env.local`, never in browser code.

```env
CHAT_API_BASE_URL=https://bandelbanget.xyz/v1
CHAT_API_KEY=your-provider-api-key
CHAT_MODEL=glm-5.3
DATABASE_URL=postgresql://postgres:your-password@127.0.0.1:5433/postgres
KNOWLEDGE_ADMIN_TOKEN=your-long-random-admin-token
```

On its first use, the server creates the `portfolio_ai.knowledge_entries` schema and seeds it from the portfolio profile, projects, skills, experience, education, certifications, and public contact data. The root-level `Reynaldi_Drajat_Ageng_Perwira_ATS_CV_2026.pdf` is an additional curated source; personal phone details are excluded from the knowledge base. Edit entries at [http://localhost:3000/admin/knowledge](http://localhost:3000/admin/knowledge); the admin API is limited to localhost and requires the token from `.env.local`. Chat conversations are not used to train the model or saved in the knowledge database. The downloadable PDF in `public/` remains separate.

## Customizing Content

All text content lives in [`src/lib/data.ts`](src/lib/data.ts) — profile, projects, experience, and section intros, each with EN/ID pairs.

### Replacing placeholder images

Sliders currently use placeholder photos from picsum.photos. To use your real system screenshots:

1. Put your images in `public/screenshots/`
2. In `src/lib/data.ts`, change each project's `images` entries, e.g.:

```ts
images: ["/screenshots/lms-1.png", "/screenshots/lms-2.png"]
```

### Replacing the CV

Replace `public/Reynaldi-Drajat-CV.pdf` with your real CV (keep the same filename).

## Deploy

The portfolio uses Cloudflare Workers with OpenNext to serve the site and its API routes. Use Node.js 22.19 or newer.

```bash
npm ci
npm run preview:cloudflare
```

Open the local URL that Wrangler prints. To publish the Worker from this checkout, sign in and deploy:

```bash
npx wrangler login
npm run deploy:cloudflare
```

### Chatbot model and database

The Cloudflare deployment uses the `AI` binding in `wrangler.jsonc` with Gemma 4 26B. It uses the portfolio and retrieved knowledge entries as context. Simple test messages and greetings are handled directly, and the chatbot uses built-in answers if inference fails or returns an unrelated reply. `npm run preview:cloudflare` tests the Worker locally using your signed-in Cloudflare account for model inference.

Create a database in the [Neon console](https://console.neon.tech/) and copy its PostgreSQL connection string. Add it as the Worker's `DATABASE_URL` secret. The first database request creates the schema and seeds the built-in knowledge. To carry over edits made through the local admin page, migrate the existing `portfolio_ai` schema before enabling the chatbot against Neon.

```bash
npx wrangler secret put DATABASE_URL
```

The Cloudflare `AI` binding authenticates through the Workers account. The plain Next.js dev server can still use an OpenAI-compatible provider configured in `.env.local` through `CHAT_API_BASE_URL`, `CHAT_MODEL`, and `CHAT_API_KEY`. The build strips the dotenv values OpenNext would otherwise embed in the Worker. For local Worker testing, put database credentials in a git-ignored `.dev.vars` file. To edit Neon's knowledge base, run the admin page locally with its own admin token and the Neon connection string.

The local OpenWA service requires a Worker-reachable HTTPS endpoint and separate OpenWA secrets to send automated WhatsApp replies from the deployed site. The lead endpoint falls back to the portfolio's manual contact link when OpenWA is unavailable. See [the OpenWA integration notes](OPENWA-INTEGRATION.md).
