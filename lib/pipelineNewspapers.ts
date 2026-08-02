// Client+server-safe metadata about the 5 supported newspaper rule sets.
// Mirrors newspaper_layout_pdf/rule_sets/__init__.py (RULE_SETS, _KEYWORD_MAP).
// Kept free of Node built-ins (no `path`/`fs`) so it can be imported from
// client components as well as server route handlers.

export interface PipelineNewspaper {
  id: number
  sinhalaName: string
  label: string
  sourceKey: string
  keywords: string[]
}

// sourceKey matches the frontend's own spelling in NEWSPAPERS / SOURCE_COLORS
// (lib/types.ts), which spells newspaper #4 "Diwaina" where the Python side
// spells it "Divaina".
export const PIPELINE_NEWSPAPERS: PipelineNewspaper[] = [
  { id: 1, sinhalaName: 'අරුණ',     label: 'Aruna',      sourceKey: 'Aruna',      keywords: ['aruna', 'අරුණ'] },
  { id: 2, sinhalaName: 'ලංකාදීප', label: 'Lankadeepa', sourceKey: 'Lankadeepa', keywords: ['lankadeepa', 'ලංකාදීප'] },
  { id: 3, sinhalaName: 'දිනමිණ',  label: 'Dinamina',   sourceKey: 'Dinamina',   keywords: ['dinamina', 'දිනමිණ'] },
  { id: 4, sinhalaName: 'දිවයින',  label: 'Divaina',    sourceKey: 'Diwaina',    keywords: ['divaina', 'diwaina', 'දිවයින'] },
  { id: 5, sinhalaName: 'මව්බිම', label: 'Mawbima',    sourceKey: 'Mawbima',    keywords: ['mawbima', 'maubima', 'මව්බිම'] },
]

export function detectRuleSetId(filename: string): number | null {
  const lower = filename.toLowerCase()
  for (const n of PIPELINE_NEWSPAPERS) {
    if (n.keywords.some(kw => lower.includes(kw.toLowerCase()))) return n.id
  }
  return null
}

export function getPipelineNewspaper(id: number | null | undefined): PipelineNewspaper | undefined {
  return PIPELINE_NEWSPAPERS.find(n => n.id === id)
}

// Basename-only, blocks path traversal and enforces .pdf. No `path` import
// needed — plain string ops so this stays usable from client code too.
export function sanitizePdfFilename(name: string): string | null {
  const base = name.split(/[\\/]/).pop()?.trim() ?? ''
  if (!base || base.includes('..') || !base.toLowerCase().endsWith('.pdf')) return null
  return base
}

// Parses a leading YYYY-MM-DD from a pdf stem (e.g. "2024-11-11" or
// "2025-11-19 -5"); returns null if not present.
export function parseDateFromStem(stem: string): string | null {
  const m = stem.match(/^(\d{4}-\d{2}-\d{2})/)
  return m ? m[1] : null
}
