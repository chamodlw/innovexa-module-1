import { NextResponse } from 'next/server'
import { getFlaskPipelineUrl } from '@/lib/pdfPipeline'
import { longFetch } from '@/lib/longFetch'

const PIPELINE_DOWN_MSG =
  'Pipeline server unreachable — start it with: python api_server.py (in newspaper_layout_pdf/)'

export async function POST(request: Request) {
  const body = await request.json()
  try {
    // Ollama LLM correction, chunked per article — can take a while (see
    // extract/route.ts for why this needs an explicit timeout override).
    const res = await longFetch(`${getFlaskPipelineUrl()}/correct`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, 20 * 60_000)
    const data = await res.json()
    if (!res.ok) {
      return NextResponse.json({ success: false, error: data.error ?? 'Post-correction failed' }, { status: res.status })
    }
    return NextResponse.json({ success: true, ...data })
  } catch {
    return NextResponse.json({ success: false, error: PIPELINE_DOWN_MSG }, { status: 503 })
  }
}
