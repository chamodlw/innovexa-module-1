import { NextResponse } from 'next/server'

const FLASK_SIMILAR_URL = process.env.FLASK_SIMILAR_URL ?? 'http://localhost:5002/similar'

interface Article {
  id: string
  title: string
  content: string
  source: string
  category: string
  confidence: number
  date: string
}

interface SimilarityCluster {
  cluster_id: string
  category: string
  event_label: string
  articles: (Article & { similarity_score: number })[]
  consensus_score: number
}

function tokenize(text: string): Set<string> {
  return new Set(text.split(/[\s,।॥\n]+/).filter(t => t.length > 2))
}

function jaccardSim(a: string, b: string): number {
  const setA = tokenize(a)
  const setB = tokenize(b)
  let intersection = 0
  setA.forEach(token => { if (setB.has(token)) intersection++ })
  const union = setA.size + setB.size - intersection
  return union === 0 ? 0 : intersection / union
}

function eventLabel(articles: Article[]): string {
  const longest = [...articles].sort((a, b) => b.title.length - a.title.length)[0]
  return longest.title.slice(0, 60) + (longest.title.length > 60 ? '...' : '')
}

export async function POST(request: Request) {
  const body = await request.json()
  const articles: Article[] = body.articles || []
  const threshold: number = body.threshold ?? 0.75
  const crossPlatform: boolean = body.cross_platform ?? false
  const ignoreCategory: boolean = body.ignore_category ?? false

  // Try Flask similarity API first
  try {
    const res = await fetch(FLASK_SIMILAR_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articles, threshold, cross_platform: crossPlatform, ignore_category: ignoreCategory }),
      signal: AbortSignal.timeout(90_000),
    })
    if (res.ok) {
      const data = await res.json()
      return NextResponse.json({ ...data, source: 'sbert' })
    }
  } catch {
    // Flask API unavailable — fall back to Jaccard below
  }

  // Jaccard / TF-IDF fallback
  await new Promise(r => setTimeout(r, 300 + Math.random() * 200))

  const THRESHOLD = Math.max(0.08, threshold * 0.15)
  const visited = new Set<string>()
  const clusters: SimilarityCluster[] = []

  const byCategory: Record<string, Article[]> = {}
  if (ignoreCategory) {
    byCategory['all'] = articles
  } else {
    for (const a of articles) {
      if (!byCategory[a.category]) byCategory[a.category] = []
      byCategory[a.category].push(a)
    }
  }

  let clusterIdx = 1
  for (const catArticles of Object.values(byCategory)) {
    if (catArticles.length < 2) continue

    for (let i = 0; i < catArticles.length; i++) {
      const a = catArticles[i]
      if (visited.has(a.id)) continue

      const group: (Article & { similarity_score: number })[] = [{ ...a, similarity_score: 1.0 }]
      visited.add(a.id)

      for (let j = i + 1; j < catArticles.length; j++) {
        const b = catArticles[j]
        if (visited.has(b.id)) continue
        // cross_platform: skip same source
        if (crossPlatform && a.source === b.source) continue
        const sim = jaccardSim(a.content + a.title, b.content + b.title)
        if (sim >= THRESHOLD) {
          group.push({ ...b, similarity_score: Math.round((0.55 + sim * 1.8) * 100) / 100 })
          visited.add(b.id)
        }
      }

      if (group.length > 1) {
        const consensusScore = group.reduce((s, x) => s + x.similarity_score, 0) / group.length
        const clusterCat = ignoreCategory
          ? group.map(x => x.category).sort((a, b) =>
              group.filter(g => g.category === b).length - group.filter(g => g.category === a).length)[0]
          : a.category
        clusters.push({
          cluster_id: `CLU-${String(clusterIdx).padStart(3, '0')}`,
          category: clusterCat,
          event_label: eventLabel(group),
          articles: group,
          consensus_score: Math.round(Math.min(0.99, consensusScore) * 100) / 100,
        })
        clusterIdx++
      }
    }
  }

  return NextResponse.json({
    success: true,
    clusters,
    total_clusters: clusters.length,
    total_articles_clustered: clusters.reduce((s, c) => s + c.articles.length, 0),
    source: 'jaccard',
  })
}
