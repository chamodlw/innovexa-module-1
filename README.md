# Innovexa — Module 1 Admin Dashboard

A professional Next.js admin panel for the Innovexa Sinhala News Analysis System — Module 1: News Categorization & Similar News Identification.

## Features

- **Sinhala Text Input** — Paste or type Sinhala articles directly. Uses Google Fonts Noto Sans Sinhala for correct rendering.
- **One-Click Categorize** — Classifies all loaded articles into Politics, Business, Sports, Crime, Education, or Health.
- **One-Click Similar News** — Groups articles from different newspapers covering the same event into clusters.
- **Interactive Dashboard** — Live stats, category distribution chart, cluster preview.
- **Mock API** — Works standalone without the FastAPI backend (Jaccard similarity + keyword-based classification). Wire up to real FastAPI by changing the fetch URLs.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Workflow

1. **Articles tab** → Click "Load Samples" (10 Sinhala articles) or "Add Article" to manually enter Sinhala text.
2. **Categorize tab** → Click "Categorize Now" (1 click) — all articles classified.
3. **Similar News tab** → Click "Find Similar News" (1 click) — cross-publication event clusters formed.

## Connecting to FastAPI Backend

The mock API routes are at:
- `app/api/categorize/route.ts` — replace mock logic with `fetch('http://localhost:8000/categorize', ...)`
- `app/api/similar/route.ts` — replace with `fetch('http://localhost:8000/similar', ...)`

## Structure

```
app/
  page.tsx                  ← Main shell (state management)
  layout.tsx                ← Root layout + fonts
  globals.css               ← Tailwind + custom CSS variables
  api/
    categorize/route.ts     ← POST /api/categorize (mock → FastAPI bridge)
    similar/route.ts        ← POST /api/similar (mock → FastAPI bridge)
components/
  layout/
    Sidebar.tsx             ← Navigation sidebar
    Header.tsx              ← Top bar
  ui/
    CategoryBadge.tsx       ← Color-coded category pill
    SourceTag.tsx           ← Newspaper source tag
  DashboardTab.tsx          ← Overview stats & charts
  ArticlesTab.tsx           ← Article management + Sinhala input form
  CategorizeTab.tsx         ← Categorization runner & results
  SimilarTab.tsx            ← Similarity clusters viewer
lib/
  types.ts                  ← Shared TypeScript types
  sampleData.ts             ← 10 sample Sinhala articles for demo
```

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Lucide React** (icons)
- **Noto Sans Sinhala** (Google Fonts — Unicode Sinhala rendering)
- **DM Sans + Sora** (UI fonts)

## Categories

| Category  | Sinhala Keywords Used |
|-----------|----------------------|
| Politics  | ජනාධිපති, රජය, ඇමති, පාර්ලිමේන්තු |
| Business  | ආර්ථික, ව්‍යාපාර, රූපියල්, ආයෝජන |
| Sports    | ක්‍රීඩා, ශූරතාව, ක්‍රිකට්, ෆුට්බෝල් |
| Crime     | අත්අඩංගු, පොලිස්, නඩු, ප්‍රහාර |
| Education | පාසල, විශ්ව විද්‍යාල, සිසුන්, ගුරු |
| Health    | රෝහල, සෞඛ්‍ය, ඖෂධ, වෛද්‍ය |

---

**Innovexa Group** | Faculty of Information Technology, University of Moratuwa | 2026
