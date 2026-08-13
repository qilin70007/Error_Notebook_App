import { describe, expect, it } from 'vitest'
import { getSolutionModelForItem, matchSolutionModel, solutionModels } from './solutionModels'
import type { ErrorItem } from '../types'

describe('standard solution models', () => {
  it('contains complete model coverage for all three subjects', () => {
    expect(solutionModels).toHaveLength(27)
    expect(solutionModels.filter((model) => model.subject === '语文')).toHaveLength(9)
    expect(solutionModels.filter((model) => model.subject === '数学')).toHaveLength(9)
    expect(solutionModels.filter((model) => model.subject === '英语')).toHaveLength(9)
    expect(solutionModels.every((model) => model.steps.length >= 4 && model.checks.length >= 3)).toBe(true)
  })

  it('matches representative Shanghai middle-school question types', () => {
    expect(matchSolutionModel('语文', '分析文章开头环境描写在全文中的作用').id).toBe('cn-function')
    expect(matchSolutionModel('数学', '解方程 2(x-3)+5=3x-4').id).toBe('math-equation')
    expect(matchSolutionModel('英语', 'He has lived here since 2021. 时态填空').id).toBe('en-tense-voice')
  })

  it('respects a manually selected model and safely falls back for old data', () => {
    const base = {
      id: 'legacy', subject: '数学', title: '综合题', question: '', studentAnswer: '', correctAnswer: '', source: '',
      grade: '七年级', knowledgePoints: ['综合运用'], mistakeType: '方法不熟', rootCause: '', explanation: '',
      correctSolution: '', improvementAdvice: '', variants: [], tags: [], mastered: false, reviewCount: 0, correctCount: 0,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), analysisMode: 'local',
    } satisfies ErrorItem

    expect(getSolutionModelForItem(base).id).toBe('math-general')
    expect(getSolutionModelForItem({ ...base, solutionModelId: 'math-word-problem' }).id).toBe('math-word-problem')
  })
})
