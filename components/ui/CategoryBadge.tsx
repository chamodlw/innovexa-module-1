import type { Category } from '@/lib/types'
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/types'

interface CategoryBadgeProps {
  category: Category
  size?: 'sm' | 'md'
}

export default function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  return (
    <span className={`category-badge ${CATEGORY_COLORS[category]} ${size === 'sm' ? 'text-[0.65rem]' : ''}`}>
      {CATEGORY_LABELS[category]}
    </span>
  )
}
