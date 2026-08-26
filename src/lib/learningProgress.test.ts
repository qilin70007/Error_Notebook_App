import { describe, expect, it } from 'vitest'
import {
  activateLearningTopic,
  completeTopicPractice,
  completedTopicIds,
  emptyLearningProgress,
  practicedOnDate,
  practiceCountForTopic,
  roundProgressForTopic,
} from './learningProgress'

describe('learning progress', () => {
  it('keeps one active topic while preserving previous practice records', () => {
    const first = activateLearningTopic(emptyLearningProgress, 'topic-02', new Date('2026-08-01T08:00:00'))
    const practiced = completeTopicPractice(first, 'topic-02', ['列出全部事情'], '一分钟列完', new Date('2026-08-01T09:00:00'))
    const switched = activateLearningTopic(practiced, 'topic-09', new Date('2026-08-02T08:00:00'))

    expect(switched.activeTopicId).toBe('topic-09')
    expect(practiceCountForTopic(switched, 'topic-02')).toBe(1)
  })

  it('updates the same day instead of creating fake repeated check-ins', () => {
    const first = completeTopicPractice(emptyLearningProgress, 'topic-03', ['定问题'], '第一版', new Date('2026-08-03T08:00:00'))
    const second = completeTopicPractice(first, 'topic-03', ['定问题', '定标准'], '补充标准', new Date('2026-08-03T20:00:00'))

    expect(second.records).toHaveLength(1)
    expect(practicedOnDate(second, 'topic-03', new Date('2026-08-03T22:00:00'))?.note).toBe('补充标准')
  })

  it('finishes one practice round after seven distinct days without requiring a streak', () => {
    let progress = emptyLearningProgress
    const days = [1, 2, 4, 7, 10, 14, 20]
    for (const day of days) {
      progress = completeTopicPractice(progress, 'topic-13', ['遮住答案重做'], '', new Date(`2026-08-${String(day).padStart(2, '0')}T18:00:00`))
    }

    expect(practiceCountForTopic(progress, 'topic-13')).toBe(7)
    expect(roundProgressForTopic(progress, 'topic-13')).toBe(7)
    expect(completedTopicIds(progress)).toContain('topic-13')
  })
})
