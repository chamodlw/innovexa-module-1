'use client'
import { FileText, Tags, GitMerge, TrendingUp, Newspaper } from 'lucide-react'
import type { CategorizedArticle, SimilarityCluster, Category } from '@/lib/types'
import { CATEGORY_LABELS } from '@/lib/types'
import CategoryBadge from '@/components/ui/CategoryBadge'

interface DashboardTabProps {
  articles: CategorizedArticle[]
  clusters: SimilarityCluster[]
  onNavigate: (tab: string) => void
}

const CATEGORY_ICONS: Record<Category, string> = {
  politics:  '🏛️',
  business:  '💼',
  sports:    '🏅',
  crime:     '⚖️',
  education: '🎓',
  health:    '🏥',
}

export default function DashboardTab({ articles, clusters, onNavigate }: DashboardTabProps) {
  const categorized = articles.filter(a => a.category)
  const categoryStats = categorized.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1
    return acc
  }, {} as Record<Category, number>)

  const topCategories = Object.entries(categoryStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6) as [Category, number][]

  const stats = [
    { label: 'Total Articles', value: articles.length, icon: FileText, color: 'bg-ink-50 text-ink-600', border: 'border-ink-200' },
    { label: 'Categorized', value: categorized.length, icon: Tags, color: 'bg-accent-50 text-accent-600', border: 'border-accent-200' },
    { label: 'Event Clusters', value: clusters.length, icon: GitMerge, color: 'bg-violet-light text-violet-DEFAULT', border: 'border-violet-border' },
    { label: 'Avg Confidence', value: categorized.length > 0 ? `${Math.round(categorized.reduce((s,a) => s + (a.confidence || 0), 0) / categorized.length * 100)}%` : '—', icon: TrendingUp, color: 'bg-amber-light text-amber-DEFAULT', border: 'border-amber-border' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, border }) => (
          <div key={label} className={`bg-white rounded-xl border ${border} p-4 card-lift`}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-ink-500 text-xs font-medium">{label}</p>
              <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
                <Icon size={15} />
              </div>
            </div>
            <p className="text-2xl font-display font-semibold text-ink-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-ink-800 text-sm">Category Distribution</h3>
            <button onClick={() => onNavigate('categorize')} className="text-accent text-xs hover:underline">View all →</button>
          </div>
          {topCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-ink-400">
              <Tags size={28} className="mb-2 opacity-40" />
              <p className="text-sm">No categorized articles yet</p>
              <p className="text-xs mt-1">Run categorization from the Articles tab</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {topCategories.map(([cat, count]) => {
                const pct = Math.round((count / categorized.length) * 100)
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-base w-6">{CATEGORY_ICONS[cat]}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-ink-700">{CATEGORY_LABELS[cat]}</span>
                        <span className="text-xs text-ink-400">{count} articles</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-500 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-ink-500 w-8 text-right">{pct}%</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Event clusters preview */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-ink-800 text-sm">Event Clusters</h3>
            <button onClick={() => onNavigate('similar')} className="text-accent text-xs hover:underline">View all →</button>
          </div>
          {clusters.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-ink-400">
              <GitMerge size={28} className="mb-2 opacity-40" />
              <p className="text-sm">No clusters detected yet</p>
              <p className="text-xs mt-1">Run similarity detection first</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {clusters.slice(0, 4).map(cluster => (
                <div key={cluster.cluster_id} className="flex items-start gap-3 p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex-shrink-0 mt-0.5">
                    <CategoryBadge category={cluster.category} size="sm" />
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* <p className="text-xs text-ink-700 sinhala-text leading-snug line-clamp-2">{cluster.event_label}</p> */}
                    <p className="text-xs text-ink-400 mt-1">{cluster.articles.length} sources · {Math.round(cluster.consensus_score * 100)}% consensus</p>
                  </div>
                </div>
              ))}
              {clusters.length > 4 && (
                <p className="text-xs text-ink-400 text-center pt-1">+{clusters.length - 4} more clusters</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recent articles */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-ink-800 text-sm">Recent Articles</h3>
          <button onClick={() => onNavigate('articles')} className="text-accent text-xs hover:underline">Manage →</button>
        </div>
        {articles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-ink-400">
            <Newspaper size={32} className="mb-3 opacity-30" />
            <p className="text-sm font-medium">No articles added yet</p>
            <p className="text-xs mt-1">Go to Articles tab to add Sinhala news</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {articles.slice(0, 5).map(article => (
              <div key={article.id} className="py-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="sinhala-text text-sm text-ink-800 leading-snug line-clamp-1">{article.content}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-ink-400">{article.source}</span>
                  </div>
                </div>
                {article.category && <CategoryBadge category={article.category} size="sm" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
