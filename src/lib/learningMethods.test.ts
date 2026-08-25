import { describe, expect, it } from 'vitest'
import { learningTopics } from './learningMethods'

describe('47-episode learning method library', () => {
  it('contains all 23 topics and covers episodes 1 through 47 exactly once', () => {
    expect(learningTopics).toHaveLength(23)
    const episodes = learningTopics.flatMap((topic) => topic.episodes).sort((a, b) => a - b)
    expect(episodes).toEqual(Array.from({ length: 47 }, (_, index) => index + 1))
  })

  it('combines a usable method with a concrete practice in every topic', () => {
    for (const topic of learningTopics) {
      expect(topic.problem.length).toBeGreaterThan(8)
      expect(topic.methodSteps.length).toBeGreaterThanOrEqual(3)
      expect(topic.practice.instruction.length).toBeGreaterThan(8)
      expect(topic.practice.checklist.length).toBeGreaterThanOrEqual(3)
      expect(topic.practice.success.length).toBeGreaterThan(8)
    }
  })

  it('keeps subject-specific routes limited to Chinese, mathematics and English', () => {
    const subjectTopics = learningTopics.filter((topic) => topic.subject !== '通用')
    expect(subjectTopics.map((topic) => topic.subject)).toEqual(['语文', '数学', '英语'])
  })
})
