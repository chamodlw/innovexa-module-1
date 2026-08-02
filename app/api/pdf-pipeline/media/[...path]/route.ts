import { NextResponse } from 'next/server'
import { getFlaskPipelineUrl } from '@/lib/pdfPipeline'

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params
  const relpath = segments.map(encodeURIComponent).join('/')

  let res: Response
  try {
    res = await fetch(`${getFlaskPipelineUrl()}/media/${relpath}`)
  } catch {
    return NextResponse.json({ error: 'Pipeline server unreachable' }, { status: 503 })
  }

  if (!res.ok) {
    return NextResponse.json({ error: 'Not found' }, { status: res.status })
  }

  const contentType = res.headers.get('content-type') ?? 'application/octet-stream'
  const bytes = await res.arrayBuffer()
  return new NextResponse(bytes, {
    headers: { 'Content-Type': contentType, 'Cache-Control': 'no-store' },
  })
}
