'use client'
import { useEffect, useState } from 'react'
import {
  FileUp, X, Scissors, Wand2, Plus, AlertCircle,
  CheckSquare, Square, FileText, ChevronDown,
} from 'lucide-react'
import type { NewsArticle } from '@/lib/types'
import { PIPELINE_NEWSPAPERS, getPipelineNewspaper, parseDateFromStem } from '@/lib/pipelineNewspapers'

interface PdfImportPanelProps {
  onArticlesReady: (articles: NewsArticle[]) => void
  onClose: () => void
}

interface PdfListItem {
  filename: string
  sizeKb: number
  detectedRuleSetId: number | null
}

interface ArticleCrop {
  filename: string
  relpath: string
  selected: boolean
  text?: string
  correctedText?: string
}

interface PageGroup {
  pageLabel: string
  articles: ArticleCrop[]
}

interface SeparatedPdf {
  filename: string
  pdfStem: string
  newspaperName: string
  sourceKey: string
  pages: PageGroup[]
}

const SKIP_TEXT = new Set(['(no text detected)', '(could not read image)'])

function mediaUrl(relpath: string): string {
  return '/api/pdf-pipeline/media/' + relpath.split('/').map(encodeURIComponent).join('/')
}

export default function PdfImportPanel({ onArticlesReady, onClose }: PdfImportPanelProps) {
  const [pdfs, setPdfs] = useState<PdfListItem[]>([])
  const [loadingPdfs, setLoadingPdfs] = useState(false)
  const [listError, setListError] = useState<string | null>(null)

  const [uploadType, setUploadType] = useState<number>(2)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [rowType, setRowType] = useState<Record<string, number>>({})

  const [separating, setSeparating] = useState(false)
  const [separateError, setSeparateError] = useState<string | null>(null)
  const [separated, setSeparated] = useState<SeparatedPdf[]>([])

  const [extracting, setExtracting] = useState(false)
  const [extractError, setExtractError] = useState<string | null>(null)
  const [extracted, setExtracted] = useState(false)

  const [correcting, setCorrecting] = useState(false)
  const [correctError, setCorrectError] = useState<string | null>(null)

  useEffect(() => { fetchPdfs() }, [])

  async function fetchPdfs() {
    setLoadingPdfs(true)
    setListError(null)
    try {
      const res = await fetch('/api/pdf-pipeline/pdfs')
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Failed to list PDFs')
      setPdfs(data.pdfs)
      setRowType(prev => {
        const next = { ...prev }
        for (const p of data.pdfs as PdfListItem[]) {
          if (next[p.filename] === undefined && p.detectedRuleSetId) next[p.filename] = p.detectedRuleSetId
        }
        return next
      })
    } catch (e: any) {
      setListError(e.message ?? 'Failed to list PDFs')
    } finally {
      setLoadingPdfs(false)
    }
  }

  async function handleUpload() {
    if (!uploadFile) return
    setUploading(true)
    setListError(null)
    try {
      const fd = new FormData()
      fd.append('file', uploadFile)
      const res = await fetch('/api/pdf-pipeline/pdfs', { method: 'POST', body: fd })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Upload failed')
      setUploadFile(null)
      await fetchPdfs()
      setSelected(prev => ({ ...prev, [data.filename]: true }))
      setRowType(prev => ({ ...prev, [data.filename]: prev[data.filename] ?? data.detectedRuleSetId ?? uploadType }))
    } catch (e: any) {
      setListError(e.message ?? 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const checkedFilenames = pdfs.filter(p => selected[p.filename]).map(p => p.filename)
  const canSeparate = checkedFilenames.length > 0 && checkedFilenames.every(f => rowType[f])

  async function handleSeparate() {
    setSeparating(true)
    setSeparateError(null)
    try {
      const jobs = checkedFilenames.map(f => ({ filename: f, rule_set_id: rowType[f] }))
      const res = await fetch('/api/pdf-pipeline/separate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobs }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Separation failed')

      const ok = (data.results ?? []).filter((r: any) => !r.error)
      const errs = (data.results ?? []).filter((r: any) => r.error)
      if (errs.length) setSeparateError(errs.map((e: any) => `${e.filename}: ${e.error}`).join('; '))

      const newPdfs: SeparatedPdf[] = ok.map((r: any) => ({
        filename: r.filename,
        pdfStem: r.pdf_stem,
        newspaperName: r.newspaper_name,
        sourceKey: getPipelineNewspaper(rowType[r.filename])?.sourceKey ?? 'Unknown',
        pages: r.pages.map((pg: any) => ({
          pageLabel: pg.page_label,
          articles: pg.articles.map((a: any) => ({ filename: a.filename, relpath: a.relpath, selected: true })),
        })),
      }))

      setSeparated(prev => {
        const byStem = new Map(prev.map(p => [p.pdfStem, p]))
        for (const np of newPdfs) byStem.set(np.pdfStem, np)
        return Array.from(byStem.values())
      })
    } catch (e: any) {
      setSeparateError(e.message ?? 'Separation failed')
    } finally {
      setSeparating(false)
    }
  }

  function toggleArticle(pdfStem: string, pageLabel: string, filename: string) {
    setSeparated(prev => prev.map(p => p.pdfStem !== pdfStem ? p : {
      ...p,
      pages: p.pages.map(pg => pg.pageLabel !== pageLabel ? pg : {
        ...pg,
        articles: pg.articles.map(a => a.filename !== filename ? a : { ...a, selected: !a.selected }),
      }),
    }))
  }

  function applyText(pdfStem: string, items: { page_label: string; filename: string; text: string }[], field: 'text' | 'correctedText') {
    setSeparated(prev => prev.map(p => p.pdfStem !== pdfStem ? p : {
      ...p,
      pages: p.pages.map(pg => ({
        ...pg,
        articles: pg.articles.map(a => {
          const match = items.find(i => i.page_label === pg.pageLabel && i.filename === a.filename)
          return match ? { ...a, [field]: match.text } : a
        }),
      })),
    }))
  }

  const totalSelectedCrops = separated.reduce(
    (n, p) => n + p.pages.reduce((m, pg) => m + pg.articles.filter(a => a.selected).length, 0), 0
  )

  async function handleExtract() {
    setExtracting(true)
    setExtractError(null)
    try {
      for (const pdf of separated) {
        const items = pdf.pages.flatMap(pg =>
          pg.articles.filter(a => a.selected).map(a => ({ page_label: pg.pageLabel, filename: a.filename }))
        )
        if (!items.length) continue
        const res = await fetch('/api/pdf-pipeline/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pdf_stem: pdf.pdfStem, items }),
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || `Extraction failed for ${pdf.filename}`)
        applyText(pdf.pdfStem, data.items, 'text')
      }
      setExtracted(true)
    } catch (e: any) {
      setExtractError(e.message ?? 'Extraction failed')
    } finally {
      setExtracting(false)
    }
  }

  async function handleCorrect() {
    setCorrecting(true)
    setCorrectError(null)
    try {
      for (const pdf of separated) {
        const items = pdf.pages.flatMap(pg =>
          pg.articles
            .filter(a => a.selected && a.text && !SKIP_TEXT.has(a.text))
            .map(a => ({ page_label: pg.pageLabel, filename: a.filename, text: a.text as string }))
        )
        if (!items.length) continue
        const res = await fetch('/api/pdf-pipeline/correct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pdf_stem: pdf.pdfStem, items }),
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || `Post-correction failed for ${pdf.filename}`)
        applyText(pdf.pdfStem, data.items, 'correctedText')
      }
    } catch (e: any) {
      setCorrectError(e.message ?? 'Post-correction failed')
    } finally {
      setCorrecting(false)
    }
  }

  function handleFinish() {
    const articles: NewsArticle[] = []
    for (const pdf of separated) {
      const date = parseDateFromStem(pdf.pdfStem) ?? new Date().toISOString().split('T')[0]
      for (const pg of pdf.pages) {
        for (const a of pg.articles) {
          if (!a.selected) continue
          const content = (a.correctedText ?? a.text ?? '').trim()
          if (!content || SKIP_TEXT.has(content)) continue
          articles.push({
            id: `${pdf.pdfStem}-${pg.pageLabel}-${a.filename}-${Date.now()}`,
            title: content.slice(0, 60) + (content.length > 60 ? '...' : ''),
            content,
            source: pdf.sourceKey,
            date,
          })
        }
      }
    }
    if (articles.length === 0) return
    onArticlesReady(articles)
    onClose()
  }

  return (
    <div className="bg-white rounded-xl border border-accent-300 p-5 shadow-sm animate-slide-up space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-ink-800 text-sm flex items-center gap-2">
          <FileUp size={15} className="text-accent" />
          Import from Newspaper PDF
        </h3>
        <button onClick={onClose} className="text-ink-400 hover:text-ink-700 transition-colors">
          <X size={16} />
        </button>
      </div>

      {/* Upload */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-ink-600 block">Upload a new PDF</label>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <select
              value={uploadType}
              onChange={e => setUploadType(Number(e.target.value))}
              className="appearance-none border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-300 bg-gray-50"
            >
              {PIPELINE_NEWSPAPERS.map(n => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </select>
            <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
          </div>
          <input
            type="file"
            accept="application/pdf"
            onChange={e => setUploadFile(e.target.files?.[0] ?? null)}
            className="text-xs text-ink-600 flex-1 min-w-[160px]"
          />
          <button
            onClick={handleUpload}
            disabled={!uploadFile || uploading}
            className="flex items-center gap-1.5 px-3 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {uploading ? <Spinner /> : <FileUp size={13} />}
            Upload
          </button>
        </div>
      </div>

      {/* PDF checkbox list */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-ink-600 block">
            Select PDF(s) in <span className="font-mono text-ink-500">newspaper_pdfs/</span> to separate
          </label>
          {loadingPdfs && <span className="text-xs text-ink-400">Loading...</span>}
        </div>

        {pdfs.length === 0 && !loadingPdfs ? (
          <p className="text-xs text-ink-400 py-3">No PDFs found. Upload one above.</p>
        ) : (
          <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 max-h-56 overflow-y-auto">
            {pdfs.map(p => (
              <div key={p.filename} className="flex items-center gap-2.5 px-3 py-2">
                <button onClick={() => setSelected(s => ({ ...s, [p.filename]: !s[p.filename] }))} className="text-accent flex-shrink-0">
                  {selected[p.filename] ? <CheckSquare size={16} /> : <Square size={16} className="text-ink-300" />}
                </button>
                <span className="text-sm text-ink-700 flex-1 truncate">{p.filename}</span>
                <span className="text-xs text-ink-400 flex-shrink-0">{p.sizeKb} KB</span>
                <div className="relative flex-shrink-0">
                  <select
                    value={rowType[p.filename] ?? ''}
                    onChange={e => setRowType(r => ({ ...r, [p.filename]: Number(e.target.value) }))}
                    className="appearance-none border border-gray-200 rounded-lg pl-2 pr-6 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-accent-300 bg-gray-50"
                  >
                    <option value="" disabled>Type...</option>
                    {PIPELINE_NEWSPAPERS.map(n => (
                      <option key={n.id} value={n.id}>{n.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
                </div>
              </div>
            ))}
          </div>
        )}

        {listError && <ErrorNote text={listError} />}

        <div className="flex justify-end">
          <button
            onClick={handleSeparate}
            disabled={!canSeparate || separating}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {separating ? <Spinner /> : <Scissors size={13} />}
            Separate Selected
          </button>
        </div>
        {separateError && <ErrorNote text={separateError} />}
      </div>

      {/* Separated articles review */}
      {separated.length > 0 && (
        <div className="space-y-3 border-t border-gray-100 pt-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs font-medium text-ink-600">
              Separated articles — {totalSelectedCrops} selected. Uncheck any you don&apos;t want extracted.
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExtract}
                disabled={extracting || totalSelectedCrops === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-accent text-white rounded-lg hover:bg-accent-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {extracting ? <Spinner /> : <FileText size={13} />}
                Extract Text
              </button>
              <button
                onClick={handleCorrect}
                disabled={!extracted || correcting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-ink-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {correcting ? <Spinner dark /> : <Wand2 size={13} />}
                Post-Correct
              </button>
            </div>
          </div>

          {(extracting || correcting) && (
            <div>
              <div className="processing-bar" />
              <p className="text-xs text-ink-400 mt-1.5">
                {extracting ? 'Running OCR (Surya) on selected articles...' : 'Post-correcting text (Ollama)...'}
              </p>
            </div>
          )}
          {extractError && <ErrorNote text={extractError} />}
          {correctError && <ErrorNote text={correctError} />}

          <div className="space-y-4 max-h-[28rem] overflow-y-auto pr-1">
            {separated.map(pdf => (
              <div key={pdf.pdfStem}>
                <p className="text-xs font-semibold text-ink-700 mb-1.5">{pdf.filename} — {pdf.newspaperName}</p>
                {pdf.pages.map(pg => (
                  <div key={pg.pageLabel} className="mb-2">
                    <p className="text-xs text-ink-400 mb-1">{pg.pageLabel}</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {pg.articles.map(a => (
                        <div key={a.filename} className={`border rounded-lg overflow-hidden ${a.selected ? 'border-gray-200' : 'border-gray-100 opacity-50'}`}>
                          <div className="relative">
                            <img src={mediaUrl(a.relpath)} alt={a.filename} className="w-full h-24 object-cover bg-gray-50" />
                            <button
                              onClick={() => toggleArticle(pdf.pdfStem, pg.pageLabel, a.filename)}
                              className="absolute top-1 left-1 bg-white/90 rounded p-0.5 text-accent"
                            >
                              {a.selected ? <CheckSquare size={14} /> : <Square size={14} className="text-ink-300" />}
                            </button>
                          </div>
                          {(a.correctedText ?? a.text) && (
                            <p className="sinhala-text text-xs text-ink-600 p-1.5 line-clamp-3">
                              {a.correctedText ?? a.text}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-1">
            <button
              onClick={handleFinish}
              disabled={!extracted}
              className="flex items-center gap-1.5 px-4 py-2 text-sm bg-ink-800 text-white rounded-lg hover:bg-ink-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Plus size={14} />
              Add to News Articles
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Spinner({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`w-3.5 h-3.5 border-2 rounded-full animate-spin ${dark ? 'border-ink-200 border-t-ink-600' : 'border-white/30 border-t-white'}`} />
  )
}

function ErrorNote({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-amber-DEFAULT bg-amber-light border border-amber-border rounded-lg px-3 py-2">
      <AlertCircle size={13} className="flex-shrink-0" />
      {text}
    </div>
  )
}
