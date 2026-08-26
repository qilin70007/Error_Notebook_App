import type { ErrorItem } from '../types'

const DAY_MS = 24 * 60 * 60 * 1000

function addDays(value: string, days: number): Date {
  return new Date(new Date(value).getTime() + days * DAY_MS)
}

function endOfDay(value: Date): Date {
  const end = new Date(value)
  end.setHours(23, 59, 59, 999)
  return end
}

export function getNextReviewAt(item: ErrorItem): Date | null {
  if (item.mastered || item.correctCount >= 3) return null
  if (!item.lastReviewedAt) return new Date(item.createdAt)
  if (item.correctCount === 0) return addDays(item.lastReviewedAt, 1)
  if (item.correctCount === 1) return addDays(item.lastReviewedAt, 2)
  return addDays(item.lastReviewedAt, 7)
}

export function getDueItems(items: ErrorItem[], now = new Date()): ErrorItem[] {
  const deadline = endOfDay(now).getTime()
  return items
    .filter((item) => {
      const next = getNextReviewAt(item)
      return next !== null && next.getTime() <= deadline
    })
    .sort((a, b) => (getNextReviewAt(a)?.getTime() ?? 0) - (getNextReviewAt(b)?.getTime() ?? 0))
}

export function reviewStatusText(item: ErrorItem, now = new Date()): string {
  if (item.mastered || item.correctCount >= 3) return '已掌握'
  const next = getNextReviewAt(item)
  if (!next || next.getTime() <= endOfDay(now).getTime()) return '今天复习'
  const tomorrow = endOfDay(new Date(now.getTime() + DAY_MS)).getTime()
  if (next.getTime() <= tomorrow) return '明天复习'
  return `${next.getMonth() + 1}/${next.getDate()}复习`
}

export function activeDaysInLastWeek(items: ErrorItem[], now = new Date()): number {
  const earliest = new Date(now)
  earliest.setHours(0, 0, 0, 0)
  earliest.setDate(earliest.getDate() - 6)
  const latest = endOfDay(now).getTime()
  const days = new Set<string>()

  for (const item of items) {
    for (const value of [item.createdAt, item.lastReviewedAt]) {
      if (!value) continue
      const date = new Date(value)
      if (date.getTime() < earliest.getTime() || date.getTime() > latest) continue
      days.add(`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`)
    }
  }
  return days.size
}
