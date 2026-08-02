// Server-only helpers (uses Node's `path` + process.env) — import this only
// from route handlers, never from client components. For metadata that's
// also needed client-side (newspaper list, filename detection), see
// ./pipelineNewspapers.
import path from 'path'

export * from './pipelineNewspapers'

export function getPipelineRoot(): string {
  const root = process.env.NEWSPAPER_PIPELINE_ROOT
  if (!root) {
    throw new Error('NEWSPAPER_PIPELINE_ROOT is not set (see .env.local)')
  }
  return root
}

export function pdfsDir(): string {
  return path.join(getPipelineRoot(), 'newspaper_pdfs')
}

export function getFlaskPipelineUrl(): string {
  return process.env.FLASK_PDF_PIPELINE_URL ?? 'http://localhost:5002'
}
