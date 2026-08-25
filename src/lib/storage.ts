import type { AiSettings, ErrorItem, LearningProgress } from '../types'
import { emptyLearningProgress } from './learningProgress'

const ITEMS_KEY = 'huxue-error-items-v1'
const SETTINGS_KEY = 'huxue-ai-settings-v1'
const API_KEY_SESSION = 'huxue-ai-api-key'
const LEARNING_PROGRESS_KEY = 'huxue-learning-progress-v1'

export const defaultAiSettings: AiSettings = {
  enabled: false,
  endpoint: 'https://api.openai.com/v1/responses',
  model: 'gpt-5.6-luna',
}

export function loadItems(): ErrorItem[] {
  try {
    const saved = localStorage.getItem(ITEMS_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveItems(items: ErrorItem[]): boolean {
  try {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}

export function loadSettings(): AiSettings {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY)
    return saved ? { ...defaultAiSettings, ...JSON.parse(saved) } : defaultAiSettings
  } catch {
    return defaultAiSettings
  }
}

export function saveSettings(settings: AiSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function loadSessionApiKey(): string {
  return sessionStorage.getItem(API_KEY_SESSION) ?? ''
}

export function saveSessionApiKey(key: string): void {
  if (key) sessionStorage.setItem(API_KEY_SESSION, key)
  else sessionStorage.removeItem(API_KEY_SESSION)
}

export function loadLearningProgress(): LearningProgress {
  try {
    const saved = localStorage.getItem(LEARNING_PROGRESS_KEY)
    if (!saved) return { ...emptyLearningProgress, records: [] }
    const parsed = JSON.parse(saved) as Partial<LearningProgress>
    return {
      activeTopicId: typeof parsed.activeTopicId === 'string' ? parsed.activeTopicId : undefined,
      activeStartedAt: typeof parsed.activeStartedAt === 'string' ? parsed.activeStartedAt : undefined,
      records: Array.isArray(parsed.records) ? parsed.records : [],
    }
  } catch {
    return { ...emptyLearningProgress, records: [] }
  }
}

export function saveLearningProgress(progress: LearningProgress): void {
  localStorage.setItem(LEARNING_PROGRESS_KEY, JSON.stringify(progress))
}

export function downloadBackup(items: ErrorItem[], learningProgress: LearningProgress): void {
  const blob = new Blob([JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), items, learningProgress }, null, 2)], {
    type: 'application/json',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `沪学错题本备份_${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(link.href)
}

export interface ParsedBackup {
  items: ErrorItem[]
  learningProgress: LearningProgress
}

export async function parseBackup(file: File): Promise<ParsedBackup> {
  const data = JSON.parse(await file.text())
  if (!data || !Array.isArray(data.items)) throw new Error('不是有效的错题本备份文件')
  const learningProgress = data.learningProgress && Array.isArray(data.learningProgress.records)
    ? data.learningProgress as LearningProgress
    : { ...emptyLearningProgress, records: [] }
  return { items: data.items as ErrorItem[], learningProgress }
}
