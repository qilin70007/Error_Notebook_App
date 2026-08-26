import { describe, expect, it } from 'vitest'
import { parseBackup } from './storage'

function jsonFile(data: unknown): File {
  return { text: async () => JSON.stringify(data) } as File
}

describe('backup compatibility', () => {
  it('restores an old error-only backup with empty learning progress', async () => {
    const parsed = await parseBackup(jsonFile({ version: 1, items: [{ id: 'old-item' }] }))
    expect(parsed.items).toHaveLength(1)
    expect(parsed.learningProgress.records).toEqual([])
  })

  it('restores learning-method records from a version 2 backup', async () => {
    const parsed = await parseBackup(jsonFile({
      version: 2,
      items: [],
      learningProgress: {
        activeTopicId: 'topic-13',
        records: [{ id: 'topic-13-2026-08-25', topicId: 'topic-13', date: '2026-08-25' }],
      },
    }))
    expect(parsed.learningProgress.activeTopicId).toBe('topic-13')
    expect(parsed.learningProgress.records).toHaveLength(1)
  })
})
