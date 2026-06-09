export type Category = 'politics' | 'business' | 'sports' | 'crime' | 'education' | 'health'

export interface NewsArticle {
  id: string
  title: string
  content: string
  source: string
  date: string
  category?: Category
  confidence?: number
}

export interface CategorizedArticle extends NewsArticle {
  category: Category
  confidence: number
}

export interface SimilarityCluster {
  cluster_id: string
  category: Category
  event_label: string
  articles: (CategorizedArticle & { similarity_score: number })[]
  consensus_score: number
}

export const NEWSPAPERS = ['Lankadeepa', 'Dinamina', 'Diwaina', 'Mawbima', 'Aruna', 'Unknown'] as const
export type Newspaper = typeof NEWSPAPERS[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  politics:  'Politics',
  business:  'Business',
  sports:    'Sports',
  crime:     'Crime',
  education: 'Education',
  health:    'Health',
}

export const CATEGORY_COLORS: Record<Category, string> = {
  politics:  'cat-politics',
  business:  'cat-business',
  sports:    'cat-sports',
  crime:     'cat-crime',
  education: 'cat-education',
  health:    'cat-health',
}

export const SOURCE_COLORS: Record<string, string> = {
  Lankadeepa: 'src-lankadeepa',
  Dinamina:   'src-dinamina',
  Diwaina:    'src-diwaina',
  Mawbima:    'src-mawbima',
  Aruna:      'src-aruna',
  Unknown:    'src-unknown',
}
