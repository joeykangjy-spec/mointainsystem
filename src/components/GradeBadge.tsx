import type { TrailGrade } from '../types'

interface GradeBadgeProps {
  grade: TrailGrade
  label?: string
  compact?: boolean
}

const GRADE_STYLE: Record<
  TrailGrade,
  { bg: string; text: string; border: string; shape: 'circle' | 'diamond' | 'triangle' | 'square' }
> = {
  A: {
    bg: 'bg-[#eaf7f0]',
    text: 'text-[#145337]',
    border: 'border-[#b3dec7]',
    shape: 'circle',
  },
  B: {
    bg: 'bg-[#edf5fc]',
    text: 'text-[#164a73]',
    border: 'border-[#b7d4ec]',
    shape: 'diamond',
  },
  C: {
    bg: 'bg-[#fef3eb]',
    text: 'text-[#9a3c09]',
    border: 'border-[#f3c7a7]',
    shape: 'triangle',
  },
  D: {
    bg: 'bg-[#fef2f2]',
    text: 'text-[#991b1b]',
    border: 'border-[#f4b8b8]',
    shape: 'square',
  },
}

export function GradeBadge({ grade, label, compact = false }: GradeBadgeProps) {
  const s = GRADE_STYLE[grade]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold tracking-tight ${s.bg} ${s.text} ${s.border}`}
    >
      <svg className="h-3 w-3 shrink-0" viewBox="0 0 12 12" aria-hidden="true">
        {s.shape === 'circle' && <circle cx="6" cy="6" r="4.5" fill="currentColor" />}
        {s.shape === 'diamond' && <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />}
        {s.shape === 'triangle' && <polygon points="6,1.5 11,10.5 1,10.5" fill="currentColor" />}
        {s.shape === 'square' && <rect x="2" y="2" width="8" height="8" fill="currentColor" />}
      </svg>
      <span>{compact ? `${grade} 級` : label || `${grade} 級`}</span>
    </span>
  )
}
