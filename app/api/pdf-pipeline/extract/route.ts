import { NextResponse } from 'next/server'
import { getFlaskPipelineUrl } from '@/lib/pdfPipeline'
import { longFetch } from '@/lib/longFetch'

const PIPELINE_DOWN_MSG =
  'Pipeline server unreachable — start it with: python api_server.py (in newspaper_layout_pdf/)'

export async function POST(request: Request) {
  const body = await request.json()
  try {
    // CPU-only Surya OCR is slow (observed ~10 min for 21 crops even with
    // models already warm) — needs a real timeout override, not just
    // AbortSignal (Node's fetch has its own ~5 min default underneath).
    const res = await longFetch(`${getFlaskPipelineUrl()}/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, 30 * 60_000)
    const data = await res.json()
    if (!res.ok) {
      return NextResponse.json({ success: false, error: data.error ?? 'Extraction failed' }, { status: res.status })
    }
    return NextResponse.json({ success: true, ...data })
  } catch {
    return NextResponse.json({ success: false, error: PIPELINE_DOWN_MSG }, { status: 503 })
  }
}
