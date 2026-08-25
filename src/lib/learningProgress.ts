import type { LearningPracticeRecord, LearningProgress } from '../types'

export const PRACTICE_ROUND_SIZE = 7

export const emptyLearningProgress: LearningProgress = {
  records: [],
}

export function localDateKey(value = new Date()): string {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function activateLearningTopic(
  progress: LearningProgress,
  topicId: string,
  now = new Date(),
): LearningProgress {
  if (progress.activeTopicId === topicId) return progress
  return {
    ...progress,
    activeTopicId: topicId,
    activeStartedAt: now.toISOString(),
  }
}

export function recordsForTopic(progress: LearningProgress, topicId: string): LearningPracticeRecord[] {
  return progress.records
    .filter((record) => record.topicId === topicId)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function practiceCountForTopic(progress: LearningProgress, topicId: string): number {
  return new Set(recordsForTopic(progress, topicId).map((record) => record.date)).size
}

export function roundProgressForTopic(progress: LearningProgress, topicId: string): number {
  return Math.min(PRACTICE_ROUND_SIZE, practiceCountForTopic(progress, topicId))
}

export function practicedOnDate(
  progress: LearningProgress,
  topicId: string,
  now = new Date(),
): LearningPracticeRecord | undefined {
  const date = localDateKey(now)
  return progress.records.find((record) => record.topicId === topicId && record.date === date)
}

export function completeTopicPractice(
  progress: LearningProgress,
  topicId: string,
  checkedItems: string[],
  note: string,
  now = new Date(),
): LearningProgress {
  const date = localDateKey(now)
  const record: LearningPracticeRecord = {
    id: `${topicId}-${date}`,
    topicId,
    date,
    checkedItems: [...new Set(checkedItems)],
    note: note.trim(),
    completedAt: now.toISOString(),
  }
  return {
    ...progress,
    activeTopicId: topicId,
    activeStartedAt: progress.activeTopicId === topicId
      ? progress.activeStartedAt ?? now.toISOString()
      : now.toISOString(),
    records: [...progress.records.filter((entry) => entry.id !== record.id), record],
  }
}

export function completedTopicIds(progress: LearningProgress): string[] {
  const topicIds = new Set(progress.records.map((record) => record.topicId))
  return [...topicIds].filter((topicId) => practiceCountForTopic(progress, topicId) >= PRACTICE_ROUND_SIZE)
}
