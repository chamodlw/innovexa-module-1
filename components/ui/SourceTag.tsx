import { SOURCE_COLORS } from '@/lib/types'

interface SourceTagProps {
  source: string
}

export default function SourceTag({ source }: SourceTagProps) {
  const colorClass = SOURCE_COLORS[source] || SOURCE_COLORS['Unknown']
  return (
    <span className={`source-tag ${colorClass}`}>{source}</span>
  )
}
