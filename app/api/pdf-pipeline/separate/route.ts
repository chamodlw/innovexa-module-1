import { NextResponse } from 'next/server'
import { getFlaskPipelineUrl } from '@/lib/pdfPipeline'
import { longFetch } from '@/lib/longFetch'

const PIPELINE_DOWN_MSG =
  'Pipeline server unreachable — start it with: python api_server.py (in newspaper_layout_pdf/)'

export async function POST(request: Request) {
  const body = await request.json()
  try {
    const res = await longFetch(`${getFlaskPipelineUrl()}/separate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, 10 * 60_000)
    const data = await res.json()
    if (!res.ok) {
      return NextResponse.json({ success: false, error: data.error ?? 'Separation failed' }, { status: res.status })
    }
    return NextResponse.json({ success: true, ...data })
  } catch {
    return NextResponse.json({ success: false, error: PIPELINE_DOWN_MSG }, { status: 503 })
  }
}
