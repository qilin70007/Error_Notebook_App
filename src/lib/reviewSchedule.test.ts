import { describe, expect, it } from 'vitest'
import type { ErrorItem } from '../types'
import { activeDaysInLastWeek, getDueItems, getNextReviewAt, reviewStatusText } from './reviewSchedule'

const baseItem = (overrides: Partial<ErrorItem> = {}): ErrorItem => ({
  id: 'one', subject: '数学', title: '方程', question: 'x+1=2', studentAnswer: '', correctAnswer: 'x=1',
  source: '', grade: '七年级', knowledgePoints: ['方程'], mistakeType: '方法不熟', rootCause: '', explanation: '',
  correctSolution: '', improvementAdvice: '', variants: [], tags: [], mastered: false, reviewCount: 0, correctCount: 0,
  createdAt: '2026-08-10T08:00:00.000Z', updatedAt: '2026-08-10T08:00:00.000Z', analysisMode: 'local',
  ...overrides,
})

describe('lightweight review schedule', () => {
  it('uses same-day, two-day and one-week intervals', () => {
    expect(getNextReviewAt(baseItem())?.toISOString()).toBe('2026-08-10T08:00:00.000Z')
    expect(getNextReviewAt(baseItem({ correctCount: 1, lastReviewedAt: '2026-08-10T08:00:00.000Z' }))?.toISOString()).toBe('2026-08-12T08:00:00.000Z')
    expect(getNextReviewAt(baseItem({ correctCount: 2, lastReviewedAt: '2026-08-10T08:00:00.000Z' }))?.toISOString()).toBe('2026-08-17T08:00:00.000Z')
  })

  it('only surfaces questions due today and stops after three correct reviews', () => {
    const now = new Date('2026-08-13T12:00:00.000Z')
    const due = baseItem({ id: 'due', correctCount: 1, lastReviewedAt: '2026-08-11T08:00:00.000Z' })
    const later = baseItem({ id: 'later', correctCount: 2, lastReviewedAt: '2026-08-11T08:00:00.000Z' })
    const mastered = baseItem({ id: 'done', correctCount: 3, lastReviewedAt: '2026-08-11T08:00:00.000Z' })
    expect(getDueItems([later, mastered, due], now).map((item) => item.id)).toEqual(['due'])
    expect(reviewStatusText(later, now)).toBe('8/18复习')
    expect(reviewStatusText(mastered, now)).toBe('已掌握')
  })

  it('counts active days without creating a streak that pressures the learner', () => {
    const items = [
      baseItem({ id: 'a', createdAt: '2026-08-13T02:00:00.000Z' }),
      baseItem({ id: 'b', createdAt: '2026-08-10T02:00:00.000Z', lastReviewedAt: '2026-08-13T05:00:00.000Z' }),
    ]
    expect(activeDaysInLastWeek(items, new Date('2026-08-13T12:00:00.000Z'))).toBe(2)
  })
})
