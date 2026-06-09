import { NextResponse } from 'next/server'

const FLASK_COMPARE_URL = process.env.FLASK_SIMILAR_URL
  ? process.env.FLASK_SIMILAR_URL.replace('/similar', '/compare')
  : 'http://localhost:5002/compare'

interface Article {
  id: string
  title: string
  content: string
  source: string
  date: string
  category?: string
  confidence?: number
}

function tokenize(text: string): string[] {
  return text.split(/[\s,।॥\n]+/).filter(t => t.length > 1)
}

function cosineSim(a: string, b: string): number {
  const tokA = tokenize(a)
  const tokB = tokenize(b)
  const freqA: Record<string, number> = {}
  const freqB: Record<string, number> = {}
  tokA.forEach(t => { freqA[t] = (freqA[t] ?? 0) + 1 })
  tokB.forEach(t => { freqB[t] = (freqB[t] ?? 0) + 1 })
  const vocab = new Set([...Object.keys(freqA), ...Object.keys(freqB)])
  let dot = 0, normA = 0, normB = 0
  vocab.forEach(t => {
    const va = freqA[t] ?? 0
    const vb = freqB[t] ?? 0
    dot += va * vb
    normA += va * va
    normB += vb * vb
  })
  return normA === 0 || normB === 0 ? 0 : dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

export async function POST(request: Request) {
  const body = await request.json()
  const reference: Article = body.reference
  const articles: Article[] = body.articles ?? []

  if (!reference || articles.length === 0) {
    return NextResponse.json({ success: true, results: [], reference, source: 'none' })
  }

  // Try Flask SBERT API
  try {
    const res = await fetch(FLASK_COMPARE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference, articles }),
      signal: AbortSignal.timeout(60_000),
    })
    if (res.ok) {
      const data = await res.json()
      return NextResponse.json({ ...data, source: 'sbert' })
    }
  } catch {
    // Flask unavailable — fall through to TF-IDF cosine fallback
  }

  // TF-IDF cosine fallback
  const refText = reference.title + ' ' + reference.content
  const results = articles.map(a => {
    const sim = cosineSim(refText, a.title + ' ' + a.content)
    return { ...a, similarity_score: Math.round(sim * 1000) / 1000 }
  })
  results.sort((a, b) => b.similarity_score - a.similarity_score)

  return NextResponse.json({ success: true, results, reference, source: 'tfidf' })
}
