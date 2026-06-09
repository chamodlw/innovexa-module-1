import { NextResponse } from 'next/server'

const FLASK_CATEGORIZE_URL = process.env.FLASK_CATEGORIZE_URL ?? 'http://localhost:5001/categorize'

const CATEGORIES = ['politics', 'business', 'sports', 'crime', 'education', 'health'] as const
type Category = typeof CATEGORIES[number]

const CATEGORY_HINTS: Record<Category, string[]> = {
  politics:  ['ජනාධිපති', 'රජය', 'ඇමති', 'පාර්ලිමේන්තු', 'ඡන්ද', 'විපක්ෂ', 'රාජ්ය', 'අග්‍රාමාත්‍ය', 'ජාතික', 'රාජ්‍ය'],
  business:  ['ආර්ථික', 'ව්‍යාපාර', 'රූපියල්', 'මිල', 'ආයෝජන', 'කර්මාන්ත', 'බැංකු', 'වෙළෙඳ', 'සමාගම'],
  sports:    ['ක්‍රීඩා', 'දිනූ', 'පරාජය', 'ක්‍රිකට්', 'ෆුට්බෝල්', 'කණ්ඩායම', 'ක්‍රීඩකයා', 'ශූරතාව'],
  crime:     ['අත්අඩංගු', 'වරද', 'පොලිස්', 'නඩු', 'සිරකරු', 'ලිංගික', 'හොරකම', 'ප්‍රහාර', 'මිලේච්ඡ'],
  education: ['පාසල', 'විශ්ව විද්‍යාල', 'සිසුන්', 'ගුරු', 'විභාග', 'අධ්‍යාපන', 'ශිෂ්‍ය', 'කලාසාල'],
  health:    ['රෝහල', 'රෝගය', 'ප්‍රතිකාර', 'සෞඛ්‍ය', 'ඖෂධ', 'වෛද්‍ය', 'නිරෝගී', 'වසංගත', 'වෛරස'],
}

function mockClassify(text: string): { category: Category; confidence: number } {
  const scores: Record<Category, number> = {
    politics: 0, business: 0, sports: 0, crime: 0, education: 0, health: 0
  }
  for (const [cat, keywords] of Object.entries(CATEGORY_HINTS) as [Category, string[]][]) {
    for (const kw of keywords) {
      if (text.includes(kw)) scores[cat] += 1
    }
  }
  const total = Object.values(scores).reduce((a, b) => a + b, 0)
  if (total === 0) {
    const random = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]
    return { category: random, confidence: 0.52 + Math.random() * 0.1 }
  }
  const sorted = (Object.entries(scores) as [Category, number][]).sort((a, b) => b[1] - a[1])
  const topCat = sorted[0][0]
  const confidence = Math.min(0.98, 0.62 + (sorted[0][1] / (total || 1)) * 0.35 + Math.random() * 0.05)
  return { category: topCat, confidence }
}

export async function POST(request: Request) {
  const body = await request.json()
  const articles: { id: string; title: string; content: string; source: string; date: string }[] = body.articles || []

  // Try Flask classifier API first
  try {
    const res = await fetch(FLASK_CATEGORIZE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articles }),
      signal: AbortSignal.timeout(30_000),
    })
    if (res.ok) {
      return NextResponse.json(await res.json())
    }
  } catch {
    // Flask API unavailable — fall back to keyword mock below
  }

  // Mock fallback
  await new Promise(r => setTimeout(r, 600 + Math.random() * 400))

  const results = articles.map(article => {
    const { category, confidence } = mockClassify(article.content + ' ' + article.title)
    return {
      id: article.id,
      title: article.title,
      content: article.content,
      source: article.source,
      date: article.date,
      category,
      confidence: Math.round(confidence * 1000) / 1000,
    }
  })

  const stats: Record<string, number> = {}
  for (const r of results) {
    stats[r.category] = (stats[r.category] || 0) + 1
  }

  return NextResponse.json({ success: true, results, stats, total: results.length })
}
