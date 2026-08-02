'use client'
import { useState } from 'react'
import { Plus, Trash2, FileText, Upload, X, ChevronDown, FileUp } from 'lucide-react'
import type { NewsArticle } from '@/lib/types'
import { NEWSPAPERS } from '@/lib/types'
import { SAMPLE_ARTICLES } from '@/lib/sampleData'
import CategoryBadge from '@/components/ui/CategoryBadge'
import SourceTag from '@/components/ui/SourceTag'
import PdfImportPanel from '@/components/PdfImportPanel'

interface ArticlesTabProps {
  articles: NewsArticle[]
  onArticlesChange: (articles: NewsArticle[]) => void
}

const EMPTY_FORM = { content: '', source: 'Lankadeepa' as string }

export default function ArticlesTab({ articles, onArticlesChange }: ArticlesTabProps) {
  const [showForm, setShowForm] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  function handleImportedArticles(newOnes: NewsArticle[]) {
    onArticlesChange([...articles, ...newOnes])
  }

  function handleAdd() {
    if (!form.content.trim()) return
    const text = form.content.trim()
    const newArticle: NewsArticle = {
      id: `art-${Date.now()}`,
      title: text.slice(0, 60) + (text.length > 60 ? '...' : ''),
      content: text,
      source: form.source,
      date: new Date().toISOString().split('T')[0],
    }
    onArticlesChange([...articles, newArticle])
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  function handleDelete(id: string) {
    onArticlesChange(articles.filter(a => a.id !== id))
  }

  function loadSamples() {
    const newOnes = SAMPLE_ARTICLES.filter(s => !articles.find(a => a.id === s.id))
    onArticlesChange([...articles, ...newOnes])
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-semibold text-ink-900 text-base">News Articles</h2>
          <p className="text-xs text-ink-400 mt-0.5">{articles.length} articles loaded</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImport(s => !s)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-ink-600 transition-colors"
          >
            <FileUp size={13} />
            Import PDF
          </button>
          <button
            onClick={loadSamples}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-ink-600 transition-colors"
          >
            <Upload size={13} />
            Load Samples
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-accent text-white rounded-lg hover:bg-accent-600 transition-colors"
          >
            <Plus size={14} />
            Add Article
          </button>
        </div>
      </div>

      {/* PDF import wizard */}
      {showImport && (
        <PdfImportPanel
          onArticlesReady={handleImportedArticles}
          onClose={() => setShowImport(false)}
        />
      )}

      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-accent-300 p-5 shadow-sm animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-ink-800 text-sm flex items-center gap-2">
              <Plus size={15} className="text-accent" />
              Add Sinhala News Article
            </h3>
            <button onClick={() => setShowForm(false)} className="text-ink-400 hover:text-ink-700 transition-colors">
              <X size={16} />
            </button>
          </div>
          <div className="space-y-3">
            {/* Content */}
            <div>
              <label className="text-xs font-medium text-ink-600 block mb-1">
                Article Content <span className="text-ink-400">(සිංහල)</span>
              </label>
              <textarea
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="ලිපිය ඇතුළත් කරන්න... සිංහල අකුරු සෘජුවම ටයිප් කරන්න."
                rows={5}
                className="sinhala-input w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-300 focus:border-accent-400 bg-gray-50 transition-all"
              />
              <p className="text-xs text-ink-400 mt-1">{form.content.length} characters</p>
            </div>

            {/* Source */}
            <div>
              <label className="text-xs font-medium text-ink-600 block mb-1">Newspaper Source</label>
              <div className="relative">
                <select
                  value={form.source}
                  onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                  className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-300 bg-gray-50 pr-8"
                >
                  {NEWSPAPERS.map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-ink-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!form.content.trim()}
                className="px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Add Article
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Articles list */}
      {articles.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 py-16 flex flex-col items-center text-ink-400">
          <FileText size={36} className="mb-3 opacity-30" />
          <p className="font-medium text-sm">No articles yet</p>
          <p className="text-xs mt-1">Click &quot;Load Samples&quot; for demo data, or &quot;Add Article&quot; to enter Sinhala text manually</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {articles.map((article, idx) => {
            const isExpanded = expandedId === article.id
            const cat = (article as any).category
            return (
              <div
                key={article.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden card-lift"
              >
                <div
                  className="flex items-start gap-3 p-4 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : article.id)}
                >
                  <span className="text-xs text-ink-400 font-mono mt-0.5 w-6 flex-shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="sinhala-text text-sm text-ink-800 font-medium leading-snug line-clamp-2">
                      {article.content}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <SourceTag source={article.source} />
                      {cat && <CategoryBadge category={cat} size="sm" />}
                      {(article as any).confidence && (
                        <span className="text-xs text-ink-400">
                          {Math.round((article as any).confidence * 100)}% conf.
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <ChevronDown
                      size={14}
                      className={`text-ink-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                    <button
                      onClick={e => { e.stopPropagation(); handleDelete(article.id) }}
                      className="text-ink-300 hover:text-rose-DEFAULT transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-gray-100 pt-3 animate-slide-up">
                    <p className="sinhala-text text-sm text-ink-700 leading-loose">{article.content}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
