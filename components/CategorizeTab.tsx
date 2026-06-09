'use client'
import { useState } from 'react'
import { Tags, Play, CheckCircle, AlertCircle, Filter, ChevronDown } from 'lucide-react'
import type { NewsArticle, CategorizedArticle, Category } from '@/lib/types'
import { CATEGORY_LABELS } from '@/lib/types'
import CategoryBadge from '@/components/ui/CategoryBadge'
import SourceTag from '@/components/ui/SourceTag'

interface CategorizeTabProps {
  articles: NewsArticle[]
  results: CategorizedArticle[]
  onResults: (results: CategorizedArticle[]) => void
}

const CATEGORIES: Category[] = ['politics', 'business', 'sports', 'crime', 'education', 'health']

export default function CategorizeTab({ articles, results, onResults }: CategorizeTabProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filterCat, setFilterCat] = useState<Category | 'all'>('all')

  async function runCategorization() {
    if (articles.length === 0) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articles }),
      })
      const data = await res.json()
      if (data.success) {
        onResults(data.results)
      } else {
        setError('Categorization failed. Check API connection.')
      }
    } catch {
      setError('Cannot reach API. Running in mock mode.')
    } finally {
      setLoading(false)
    }
  }

  const displayed = filterCat === 'all'
    ? results
    : results.filter(r => r.category === filterCat)

  const stats = CATEGORIES.map(cat => ({
    cat,
    count: results.filter(r => r.category === cat).length,
  })).filter(s => s.count > 0)

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Action panel */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-ink-800 text-sm">News Categorization</h3>
            <p className="text-xs text-ink-400 mt-0.5">
              Uses Scikit-Learn / fine-tuned XLM-RoBERTa model · {articles.length} articles ready
            </p>
          </div>
          <button
            onClick={runCategorization}
            disabled={loading || articles.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md active:scale-95"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Categorizing...
              </>
            ) : (
              <>
                <Play size={14} fill="currentColor" />
                Categorize Now
              </>
            )}
          </button>
        </div>
        {loading && (
          <div className="mt-3">
            <div className="processing-bar" />
            <p className="text-xs text-ink-400 mt-1.5">Processing {articles.length} Sinhala articles...</p>
          </div>
        )}
        {error && (
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-DEFAULT bg-amber-light border border-amber-border rounded-lg px-3 py-2">
            <AlertCircle size={13} />
            {error}
          </div>
        )}
        {results.length > 0 && !loading && (
          <div className="mt-3 flex items-center gap-2 text-xs text-accent-600 bg-accent-50 border border-accent-200 rounded-lg px-3 py-2">
            <CheckCircle size={13} />
            {results.length} articles categorized successfully
          </div>
        )}
      </div>

      {/* Category stats */}
      {stats.length > 0 && (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
          {stats.map(({ cat, count }) => (
            <button
              key={cat}
              onClick={() => setFilterCat(filterCat === cat ? 'all' : cat)}
              className={`p-3 rounded-xl border transition-all ${
                filterCat === cat
                  ? 'border-accent-400 bg-accent-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <p className="text-xl mb-1">
                {cat === 'politics' ? '🏛️' : cat === 'business' ? '💼' : cat === 'sports' ? '🏅' : cat === 'crime' ? '⚖️' : cat === 'education' ? '🎓' : '🏥'}
              </p>
              <p className="text-xs font-semibold text-ink-700">{count}</p>
              <p className="text-xs text-ink-400">{CATEGORY_LABELS[cat]}</p>
            </button>
          ))}
        </div>
      )}

      {/* Filter bar */}
      {results.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-ink-500 flex items-center gap-1"><Filter size={12}/> Filter:</span>
          <button
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filterCat === 'all' ? 'bg-ink-800 text-white' : 'bg-white border border-gray-200 text-ink-600 hover:border-gray-300'}`}
          >
            All ({results.length})
          </button>
          {CATEGORIES.filter(c => results.some(r => r.category === c)).map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCat(filterCat === cat ? 'all' : cat)}
              className={`transition-colors ${filterCat === cat ? '' : 'opacity-70 hover:opacity-100'}`}
            >
              <CategoryBadge category={cat} size="sm" />
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      {results.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 py-16 flex flex-col items-center text-ink-400">
          <Tags size={36} className="mb-3 opacity-30" />
          <p className="font-medium text-sm">No results yet</p>
          <p className="text-xs mt-1">
            {articles.length === 0 ? 'Add articles first from the Articles tab' : 'Click "Categorize Now" to classify all articles'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayed.map((article, idx) => (
            <div key={article.id} className="bg-white rounded-xl border border-gray-200 p-4 card-lift">
              <div className="flex items-start gap-3">
                <span className="text-xs text-ink-400 font-mono mt-0.5 w-6 flex-shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="sinhala-text text-sm text-ink-800 font-medium leading-snug line-clamp-2">{article.content}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <SourceTag source={article.source} />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <CategoryBadge category={article.category} />
                  <div className="flex items-center gap-1">
                    <div className="h-1 w-16 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent-400 rounded-full"
                        style={{ width: `${Math.round(article.confidence * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-ink-400 font-mono">{Math.round(article.confidence * 100)}%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
