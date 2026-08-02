import { NextResponse } from 'next/server'
import { mkdir, readdir, stat, writeFile } from 'fs/promises'
import path from 'path'
import { pdfsDir, detectRuleSetId, sanitizePdfFilename } from '@/lib/pdfPipeline'

export async function GET() {
  const dir = pdfsDir()
  try {
    await mkdir(dir, { recursive: true })
    const files = await readdir(dir)
    const pdfs = await Promise.all(
      files
        .filter(f => f.toLowerCase().endsWith('.pdf'))
        .map(async f => {
          const s = await stat(path.join(dir, f))
          return {
            filename: f,
            sizeKb: Math.round(s.size / 1024),
            detectedRuleSetId: detectRuleSetId(f),
          }
        })
    )
    pdfs.sort((a, b) => a.filename.localeCompare(b.filename))
    return NextResponse.json({ success: true, pdfs })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message ?? 'Failed to list PDFs' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const dir = pdfsDir()
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 })
    }
    const safeName = sanitizePdfFilename(file.name)
    if (!safeName) {
      return NextResponse.json({ success: false, error: 'Only .pdf files are supported' }, { status: 400 })
    }

    await mkdir(dir, { recursive: true })
    const bytes = Buffer.from(await file.arrayBuffer())
    await writeFile(path.join(dir, safeName), bytes)

    return NextResponse.json({
      success: true,
      filename: safeName,
      detectedRuleSetId: detectRuleSetId(safeName),
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message ?? 'Upload failed' }, { status: 500 })
  }
}
