'use client'
import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import DashboardTab from '@/components/DashboardTab'
import ArticlesTab from '@/components/ArticlesTab'
import CategorizeTab from '@/components/CategorizeTab'
import SimilarTab from '@/components/SimilarTab'
import type { NewsArticle, CategorizedArticle, SimilarityCluster } from '@/lib/types'

const TAB_META: Record<string, { title: string; subtitle: string }> = {
  dashboard:  { title: 'Overview',             subtitle: 'Module 1 — News Categorization & Similar News Identification' },
  articles:   { title: 'News Articles',         subtitle: 'Add and manage Sinhala newspaper articles' },
  categorize: { title: 'Categorize News',       subtitle: 'Auto-classify articles into Politics, Business, Sports, Crime, Education, Health' },
  similar:    { title: 'Similar News Detection', subtitle: 'Detect same events reported across multiple newspapers' },
}

export default function Home() {
  const [activeTab, setActiveTab]     = useState('dashboard')
  const [articles, setArticles]       = useState<NewsArticle[]>([])
  const [categorized, setCategorized] = useState<CategorizedArticle[]>([])
  const [clusters, setClusters]       = useState<SimilarityCluster[]>([])

  function handleArticlesChange(newArticles: NewsArticle[]) {
    setArticles(newArticles)
    setCategorized([])
    setClusters([])
  }

  function handleCategorized(results: CategorizedArticle[]) {
    setCategorized(results)
    setClusters([])
    setArticles(prev =>
      prev.map(a => {
        const r = results.find(r => r.id === a.id)
        return r ? { ...a, category: r.category, confidence: r.confidence } : a
      })
    )
  }

  const meta = TAB_META[activeTab]

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="main-content flex-1 flex flex-col">
        <Header title={meta.title} subtitle={meta.subtitle} />
        <main className="flex-1 p-6 max-w-5xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardTab
              articles={articles as CategorizedArticle[]}
              clusters={clusters}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'articles' && (
            <ArticlesTab
              articles={articles}
              onArticlesChange={handleArticlesChange}
            />
          )}
          {activeTab === 'categorize' && (
            <CategorizeTab
              articles={articles}
              results={categorized}
              onResults={handleCategorized}
            />
          )}
          {activeTab === 'similar' && (
            <SimilarTab
              articles={articles}
              categorized={categorized}
              onClusters={setClusters}
            />
          )}
        </main>
      </div>
    </div>
  )
}
