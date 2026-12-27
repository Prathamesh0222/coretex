# Coretex

AI-powered second brain and content hub. Save YouTube, Twitter/X, Spotify, or freeform notes, then let Gemini handle titles, summaries, tags, and deep search so you can find anything instantly.

![](https://res.cloudinary.com/ddsyzx9hf/image/upload/v1765206191/landing_page_xyu0so.png)

## Highlights

- Capture anything: paste links from YouTube/Twitter/Spotify or write notes in a rich text editor with embeds and previews.
- One-click AI analysis: hit Analyze and auto-fill title, summary, and tags instead of typing metadata by hand.
- Search by meaning: items are embedded with Gemini and stored in PostgreSQL + pgvector, so related items appear below exact matches.
- Spaces: group items by theme (e.g., an `AI` space that holds all AI-related videos, tweets, and notes).
- Built-in auth: Better Auth with Google, GitHub, and email/password; rate limiting on heavy endpoints.
- Polished UI: responsive landing + dashboard, live embeds, and keyboard-friendly interactions.
- Shareable brain: generate secure links so others can view curated spaces or specific items.

## Table of contents

- How it works
- Architecture & stack
- Setup (env, migrate, run)
- Product features
- AI and search
- Auth & security
- Project map
- Operations
- Roadmap

## How it works

1. Paste a link or start a note.
2. Click Analyze to fetch platform metadata + Gemini suggestions (title, summary, tags).
3. The item is embedded in the background and stored in Postgres with pgvector.
4. Searching shows exact text matches instantly, then the items closest in meaning.
5. Optionally create a share link to publish a space or selected items from your second brain.

## Architecture & stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind.
- Prisma + PostgreSQL with the `vector` extension for embeddings.
- Google Gemini for analysis and embeddings.
- Better Auth (Google, GitHub, email/password) for authentication.
- Platform metadata: YouTube Data API, Twitter API v2, Spotify Web API.

## Setup

**Prereqs:** Node 18+, Bun, and PostgreSQL with the pgvector extension available (the migrations enable it; the `pgvector/pgvector` Docker image includes it).

```bash
git clone https://github.com/prathamesh0222/coretex.git
cd coretex
bun install
```

Create a `.env` with the required keys:

```
DATABASE_URL=postgresql://user:password@localhost:5432/coretex
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your-auth-secret

GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

GEMINI_API_KEY=...
YOUTUBE_API_KEY=...
TWITTER_API_KEY=...
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
```

Then migrate and start:

```bash
bunx prisma migrate dev
bun run dev   # or: bun dev
```

## Product features

- Rich captures: live embeds for YouTube/Twitter/Spotify; rich text editor for notes.
- AI metadata: Gemini suggests title/summary/tags with one click.
- Spaces: create themed spaces (e.g., `AI`) and store related videos, tweets, and notes together.
- Sharing: generate share links for spaces or specific content/notes (with activation control) so others can browse your second brain safely.
- Tags and filters: tag any item and filter by type.
- Responsive UX: landing + dashboard, keyboard-friendly flows.

## AI and search

- Analysis (`app/api/analyze`): platform metadata fetch + Gemini title, tags and summary.
- Indexing (`services/search.service.ts`): after an item is created or edited, its title, summary, tags and note text are embedded in the background and stored as `vector(768)`.
- Search (`app/api/search`): embeds the query and returns the signed-in user's closest items by cosine similarity. Exact text matching runs in the browser and works without Gemini.
- Rate limits (`lib/rate-limit.ts`): per user, kept in each server instance's memory.
- Privacy: note text is sent to Google to create embeddings. On Gemini's free tier Google may use it to improve its products, so use a paid key for real users.

## Auth & security

- Better Auth with Google, GitHub, and email/password; sessions are stored in the database.
- Server-side validation (Zod) and Prisma cascading deletes on user-owned data.
- Keep `BETTER_AUTH_SECRET`, provider keys, and DB creds private; prefer environment variables and secret managers in production.

## Project map (quick tour)

- `app/api/analyze`: Gemini title, tag and summary suggestions.
- `app/api/search`: Search by meaning.
- `services/ai/embedding.ts`: Embedding generation (Gemini).
- `services/search.service.ts`: Indexing and vector search.
- `lib/rate-limit.ts`: Per-user rate limiting.
- `services/metadata/*`: Fetch metadata for YouTube, Twitter, Spotify.
- `components/*`: Landing UI, dashboard, embeds, rich text editor.
- `prisma/schema.prisma`: Core models (User, Item, Space, Tag, embeddings).

## Operations

- Dev: `bun run dev`
- Lint: `bun run lint`
- Build: `bun run build`
- Start (prod): `bun run start` (after `bun run build`)
- Migrations: `bunx prisma migrate dev`

## Roadmap ideas

- Browser extension/Share targets for one click captures.
- Better auto-tagging for notes and cross space insights.
- Collaborative spaces and shareable, time bound links.

---

Built to keep your best links, notes, and ideas organized and instantly searchable.
