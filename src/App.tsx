import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  BrainCircuit,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileDown,
  Filter,
  GraduationCap,
  Home,
  ListChecks,
  LoaderCircle,
  Menu,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { LearningMethodsPage } from './components/LearningMethodsPage'
import { analyzeWithAi } from './lib/ai'
import { analyzeLocally } from './lib/classifier'
import { practicedOnDate, roundProgressForTopic } from './lib/learningProgress'
import { getLearningTopic, type LearningAppAction } from './lib/learningMethods'
import { activeDaysInLastWeek, getDueItems, reviewStatusText } from './lib/reviewSchedule'
import { getSolutionModelForItem, matchSolutionModel, modelsForSubject, solutionModels } from './lib/solutionModels'
import {
  downloadBackup,
  loadItems,
  loadLearningProgress,
  loadSessionApiKey,
  loadSettings,
  parseBackup,
  saveItems,
  saveLearningProgress,
  saveSessionApiKey,
  saveSettings,
} from './lib/storage'
import type { AiAnalysis, ErrorDraft, ErrorItem, Subject, ViewKey } from './types'
import { MISTAKE_TYPES, SUBJECTS } from './types'

const subjectStyle: Record<Subject, { short: string; className: string }> = {
  语文: { short: '文', className: 'chinese' },
  数学: { short: '数', className: 'math' },
  英语: { short: '英', className: 'english' },
}

const navItems: Array<{ key: ViewKey; label: string; icon: typeof Home }> = [
  { key: 'home', label: '今天', icon: Home },
  { key: 'notebook', label: '我的错题', icon: BookOpen },
  { key: 'methods', label: '方法训练', icon: GraduationCap },
  { key: 'redo', label: '重做练习', icon: RotateCcw },
  { key: 'settings', label: '设置与备份', icon: Settings },
]

const emptyDraft: ErrorDraft = {
  subject: '智能判断',
  title: '',
  question: '',
  studentAnswer: '',
  correctAnswer: '',
  source: '',
  grade: '七年级',
  errorHint: '',
}

function createItem(draft: ErrorDraft, analysis: AiAnalysis, previous?: ErrorItem, mode: 'local' | 'ai' = 'local'): ErrorItem {
  const now = new Date().toISOString()
  const model = matchSolutionModel(
    analysis.subject,
    [draft.title, draft.question, analysis.correctSolution, analysis.explanation, ...analysis.knowledgePoints, ...analysis.tags].join(' '),
  )
  return {
    id: previous?.id ?? crypto.randomUUID(),
    subject: analysis.subject,
    title: analysis.title,
    question: draft.question.trim(),
    imageDataUrl: draft.imageDataUrl,
    studentAnswer: draft.studentAnswer.trim(),
    correctAnswer: draft.correctAnswer.trim() || analysis.correctSolution,
    source: draft.source.trim() || '未填写来源',
    grade: draft.grade,
    knowledgePoints: analysis.knowledgePoints,
    mistakeType: analysis.mistakeType,
    rootCause: analysis.rootCause,
    explanation: analysis.explanation,
    correctSolution: analysis.correctSolution,
    improvementAdvice: analysis.improvementAdvice,
    variants: analysis.variants.slice(0, 3),
    tags: [...new Set(analysis.tags)],
    mastered: previous?.mastered ?? false,
    reviewCount: previous?.reviewCount ?? 0,
    correctCount: previous?.correctCount ?? 0,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
    lastReviewedAt: previous?.lastReviewedAt,
    analysisMode: mode,
    solutionModelId: previous?.subject === analysis.subject && previous.solutionModelId ? previous.solutionModelId : model.id,
  }
}

function draftFromItem(item: ErrorItem): ErrorDraft {
  return {
    subject: item.subject,
    title: item.title,
    question: item.question,
    imageDataUrl: item.imageDataUrl,
    studentAnswer: item.studentAnswer,
    correctAnswer: item.correctAnswer,
    source: item.source,
    grade: item.grade,
    errorHint: item.rootCause,
  }
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit' }).format(new Date(value))
}

function App() {
  const [items, setItems] = useState<ErrorItem[]>(loadItems)
  const [learningProgress, setLearningProgress] = useState(loadLearningProgress)
  const [settings, setSettings] = useState(loadSettings)
  const [apiKey, setApiKey] = useState(loadSessionApiKey)
  const [view, setView] = useState<ViewKey>('home')
  const [mobileNav, setMobileNav] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<ErrorDraft>(emptyDraft)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [backgroundAnalyses, setBackgroundAnalyses] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState<Subject | '全部'>('全部')
  const [mistakeFilter, setMistakeFilter] = useState('全部错因')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<{ text: string; kind: 'ok' | 'error' } | null>(null)
  const [showApiKey, setShowApiKey] = useState(false)
  const [redoSubject, setRedoSubject] = useState<Subject | '全部'>('全部')
  const [redoQueue, setRedoQueue] = useState<ErrorItem[]>([])
  const [redoIndex, setRedoIndex] = useState(0)
  const [redoRevealed, setRedoRevealed] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [modelQuery, setModelQuery] = useState('')
  const [modelSubject, setModelSubject] = useState<Subject | '全部'>('全部')
  const backupInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!saveItems(items)) {
      setToast({ text: '本机存储空间不足，请先导出备份并删除过大的题目图片', kind: 'error' })
    }
  }, [items])
  useEffect(() => saveSettings(settings), [settings])
  useEffect(() => saveLearningProgress(learningProgress), [learningProgress])
  useEffect(() => saveSessionApiKey(apiKey), [apiKey])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return [...items]
      .filter((item) => subjectFilter === '全部' || item.subject === subjectFilter)
      .filter((item) => mistakeFilter === '全部错因' || item.mistakeType === mistakeFilter)
      .filter((item) => {
        if (!normalized) return true
        return [item.title, item.question, item.source, item.rootCause, ...item.knowledgePoints, ...item.tags]
          .join(' ')
          .toLowerCase()
          .includes(normalized)
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [items, query, subjectFilter, mistakeFilter])

  const dueItems = useMemo(() => getDueItems(items), [items])
  const activeLearningTopic = getLearningTopic(learningProgress.activeTopicId)
  const activeLearningCount = activeLearningTopic ? roundProgressForTopic(learningProgress, activeLearningTopic.id) : 0
  const practicedLearningToday = activeLearningTopic ? Boolean(practicedOnDate(learningProgress, activeLearningTopic.id)) : false

  const stats = useMemo(() => {
    const pending = items.filter((item) => !item.mastered).length
    const mastered = items.filter((item) => item.mastered).length
    const weaknessMap = new Map<string, number>()
    items.filter((item) => !item.mastered).forEach((item) => {
      item.knowledgePoints.forEach((point) => weaknessMap.set(point, (weaknessMap.get(point) ?? 0) + 1))
    })
    const focus = [...weaknessMap.entries()].sort((a, b) => b[1] - a[1])[0]
    return { pending, mastered, focus, activeDays: activeDaysInLastWeek(items) }
  }, [items])

  const filteredModels = useMemo(() => {
    const normalized = modelQuery.trim().toLowerCase()
    return solutionModels.filter((model) => {
      if (modelSubject !== '全部' && model.subject !== modelSubject) return false
      if (!normalized) return true
      return [model.title, model.category, model.coreMethod, model.answerTemplate, ...model.applicableTo, ...model.keywords]
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    })
  }, [modelQuery, modelSubject])

  const notify = (text: string, kind: 'ok' | 'error' = 'ok') => setToast({ text, kind })

  const openCreate = () => {
    setEditingId(null)
    setDraft(emptyDraft)
    setShowAdvanced(false)
    setShowEditor(true)
  }

  const handleLearningAction = (action: LearningAppAction, subject?: Subject | '通用') => {
    const targetSubject = subject && subject !== '通用' ? subject : undefined
    if (action === 'new-error') {
      openCreate()
      if (targetSubject) setDraft({ ...emptyDraft, subject: targetSubject })
      return
    }
    if (action === 'notebook') {
      if (targetSubject) setSubjectFilter(targetSubject)
      setView('notebook')
      return
    }
    if (action === 'redo') {
      setRedoQueue([])
      setRedoSubject(targetSubject ?? '全部')
      setView('redo')
      return
    }
    setModelQuery('')
    setModelSubject(targetSubject ?? '全部')
    setView('models')
  }

  const openEdit = (item: ErrorItem) => {
    setEditingId(item.id)
    setDraft(draftFromItem(item))
    setShowAdvanced(true)
    setShowEditor(true)
  }

  const submitDraft = () => {
    if (!draft.question.trim() && !draft.imageDataUrl) {
      notify('请填写题目文字或上传题目图片', 'error')
      return
    }
    const previous = editingId ? items.find((item) => item.id === editingId) : undefined
    const saved = createItem(draft, analyzeLocally(draft), previous, 'local')
    setItems((current) => (previous ? current.map((item) => (item.id === previous.id ? saved : item)) : [saved, ...current]))
    setShowEditor(false)
    if (previous) {
      setView('notebook')
      setExpandedId(saved.id)
      notify('错题已更新')
    } else {
      setView('home')
      setExpandedId(null)
      notify('已保存，今天复习时再看')
    }

    if (settings.enabled && apiKey.trim()) {
      setBackgroundAnalyses((count) => count + 1)
      void analyzeWithAi(draft, settings, apiKey)
        .then((analysis) => {
          setItems((current) => current.map((entry) => entry.id === saved.id ? createItem(draft, analysis, entry, 'ai') : entry))
        })
        .catch(() => {
          // 本地整理已经保存成功，在线增强失败不打断日常录题。
        })
        .finally(() => setBackgroundAnalyses((count) => Math.max(0, count - 1)))
    }
  }

  const reanalyze = async (item: ErrorItem) => {
    if (!settings.enabled || !apiKey.trim()) {
      setView('settings')
      notify('请先开启 AI 并填写本次会话的 API Key', 'error')
      return
    }
    setIsAnalyzing(true)
    try {
      const analysis = await analyzeWithAi(draftFromItem(item), settings, apiKey)
      const updated = createItem(draftFromItem(item), analysis, item, 'ai')
      setItems((current) => current.map((entry) => (entry.id === item.id ? updated : entry)))
      notify('AI 分析已更新')
    } catch (error) {
      notify(error instanceof Error ? error.message : 'AI 分析失败', 'error')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const removeItem = (id: string) => {
    if (!window.confirm('确定删除这道错题吗？此操作无法撤销。')) return
    setItems((current) => current.filter((item) => item.id !== id))
    setSelected((current) => {
      const next = new Set(current)
      next.delete(id)
      return next
    })
    notify('错题已删除')
  }

  const exportItems = async () => {
    const target = selected.size ? items.filter((item) => selected.has(item.id)) : filteredItems
    try {
      const { exportRedoDocx } = await import('./lib/exportDocx')
      await exportRedoDocx(target)
      notify(`已导出 ${target.length} 道题的 DOCX 重做卷`)
    } catch (error) {
      notify(error instanceof Error ? error.message : '导出失败', 'error')
    }
  }

  const beginRedo = (candidates: ErrorItem[], limit = 5) => {
    if (!candidates.length) {
      notify('当前筛选下没有待复习错题', 'error')
      return
    }
    setRedoQueue([...candidates].sort(() => Math.random() - 0.5).slice(0, limit))
    setRedoIndex(0)
    setRedoRevealed(false)
    setView('redo')
  }

  const startTodayRedo = () => beginRedo(dueItems, 5)

  const startExtraRedo = () => beginRedo(
    items.filter((item) => !item.mastered && (redoSubject === '全部' || item.subject === redoSubject)),
    5,
  )

  const gradeRedo = (correct: boolean) => {
    const current = redoQueue[redoIndex]
    const nextCorrectCount = correct ? current.correctCount + 1 : 0
    const updated = {
      ...current,
      reviewCount: current.reviewCount + 1,
      correctCount: nextCorrectCount,
      mastered: nextCorrectCount >= 3,
      lastReviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setItems((all) => all.map((item) => (item.id === current.id ? updated : item)))
    setRedoQueue((queue) => queue.map((item, index) => (index === redoIndex ? updated : item)))
    if (redoIndex + 1 >= redoQueue.length) {
      setRedoIndex(redoQueue.length)
      notify('本轮重做完成')
    } else {
      setRedoIndex((index) => index + 1)
      setRedoRevealed(false)
    }
  }

  const importBackup = async (file?: File) => {
    if (!file) return
    try {
      const imported = await parseBackup(file)
      if (!window.confirm(`将导入 ${imported.items.length} 道错题，并恢复学习方法练习记录，是否继续？`)) return
      setItems(imported.items)
      setLearningProgress(imported.learningProgress)
      notify('备份已恢复')
    } catch (error) {
      notify(error instanceof Error ? error.message : '导入失败', 'error')
    }
  }

  const renderHome = () => (
    <div className="page-stack">
      <section className={`today-panel panel ${dueItems.length || !items.length ? '' : 'done'}`}>
        <span className="today-icon">{!items.length ? <BookOpen /> : dueItems.length ? <Clock3 /> : <CheckCircle2 />}</span>
        <div className="today-copy">
          <p className="eyebrow">今日 5 分钟</p>
          <h1>{!items.length ? '从第一道有代表性的错题开始' : dueItems.length ? `${Math.min(dueItems.length, 5)} 道题，现在重做最合适` : '今天已经完成，可以收工了'}</h1>
          <p>{!items.length ? '不用补录以前的题。以后遇到真正值得再看的错误，拍张照片留下一句话即可。' : dueItems.length ? '系统只在该复习的日子提醒：当天、2 天后、1 周后。每天最多 5 题。' : '不需要为了打卡硬做题。遇到有代表性的错题，再顺手记下来。'}</p>
        </div>
        <div className="today-actions">{dueItems.length > 0 && <button className="primary large" onClick={startTodayRedo}><RotateCcw size={18} />开始今日复习</button>}<button className={dueItems.length ? 'secondary' : 'primary'} onClick={openCreate}><Plus size={18} />记一道代表性错题</button></div>
      </section>

      <section className={`learning-home-card panel ${practicedLearningToday ? 'done' : ''}`}>
        <span><GraduationCap /></span>
        <div>{activeLearningTopic ? <><p className="eyebrow">本轮只练一个方法 · {activeLearningCount}/7</p><h2>{activeLearningTopic.title}</h2><p>{practicedLearningToday ? '今天已经真实练过一次，不用为了连续打卡继续加量。' : activeLearningTopic.practice.instruction}</p></> : <><p className="eyebrow">47 集学习方法 · 23 个专题</p><h2>先选一个最想改善的问题</h2><p>方法不是拿来收藏的。一次只练一个专题，每次完成一个小动作。</p></>}</div>
        <button className={activeLearningTopic && !practicedLearningToday ? 'primary' : 'secondary'} onClick={() => setView('methods')}>{activeLearningTopic ? practicedLearningToday ? '查看当前专题' : '开始今天练习' : '选择当前专题'}<ChevronRight size={16} /></button>
      </section>

      {items.length > 0 && <><section className="simple-stat-grid">
        <article><strong>{stats.activeDays}</strong><span>本周使用天数</span><small>不要求连续打卡</small></article>
        <article><strong>{stats.pending}</strong><span>还未掌握</span><small>按节奏慢慢消化</small></article>
        <article><strong>{stats.mastered}</strong><span>已经掌握</span><small>连续 3 次独立做对</small></article>
      </section>

      <section className="weekly-focus panel">
        <div><p className="eyebrow">本周只盯一个点</p>{stats.focus ? <><h2>{stats.focus[0]}</h2><p>{stats.focus[1]} 道相关错题还未掌握，不必同时解决所有问题。</p></> : <><h2>暂时没有明显薄弱点</h2><p>保持现在的节奏即可。</p></>}</div>
        <div className="focus-actions">{stats.focus && <button className="secondary" onClick={() => { setQuery(stats.focus?.[0] ?? ''); setView('notebook') }}>查看相关错题</button>}<button className="text-button" onClick={() => { const focusSubject = items.find((item) => !item.mastered && item.knowledgePoints.includes(stats.focus?.[0] ?? ''))?.subject; setModelQuery(''); setModelSubject(focusSubject ?? '全部'); setView('models') }}>需要时查解题方法 <ChevronRight size={15} /></button></div>
      </section></>}

      {items.length > 0 && <section className="panel recent-panel">
        <div className="panel-heading"><div><p className="eyebrow">最近记录</p><h2>只保存值得再看的题</h2></div><button className="text-button" onClick={() => setView('notebook')}>全部错题 <ChevronRight size={16} /></button></div>
        <div className="recent-grid">
          {items.slice(0, 3).map((item) => <button className="recent-card" key={item.id} onClick={() => { setView('notebook'); setExpandedId(item.id) }}>
            <span className={`subject-badge ${subjectStyle[item.subject].className}`}>{subjectStyle[item.subject].short}</span>
            <div><strong>{item.title}</strong><small>{item.knowledgePoints.join(' · ')}</small><em className={item.mastered ? 'mastered' : ''}>{item.mastered ? '已掌握' : item.mistakeType}</em></div>
            <ChevronRight size={17} />
          </button>)}
        </div>
      </section>}
    </div>
  )

  const renderNotebook = () => {
    const allVisibleSelected = filteredItems.length > 0 && filteredItems.every((item) => selected.has(item.id))
    return <div className="page-stack">
      <section className="page-title-row">
        <div><p className="eyebrow">少而有用</p><h1>我的错题</h1><p>只保留有代表性的题，重点看“错在哪、怎么做、下次注意什么”。</p></div>
        <div className="title-actions"><button className="secondary" onClick={exportItems}><FileDown size={18} />{selected.size ? `导出已选 ${selected.size} 道` : '导出当前结果'}</button><button className="primary" onClick={openCreate}><Plus size={18} />录入错题</button></div>
      </section>
      <section className="toolbar panel">
        <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索题目、知识点、来源……" />{query && <button onClick={() => setQuery('')}><X size={16} /></button>}</label>
        <div className="filter-control"><Filter size={17} /><select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value as Subject | '全部')}><option>全部</option>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select></div>
        <div className="filter-control"><select value={mistakeFilter} onChange={(event) => setMistakeFilter(event.target.value)}><option>全部错因</option>{MISTAKE_TYPES.map((type) => <option key={type}>{type}</option>)}</select></div>
      </section>
      {filteredItems.length ? <>
        <label className="select-all"><input type="checkbox" checked={allVisibleSelected} onChange={() => setSelected(allVisibleSelected ? new Set() : new Set(filteredItems.map((item) => item.id)))} />选择当前全部错题</label>
        <section className="notebook-list">
          {filteredItems.map((item) => {
            const expanded = expandedId === item.id
            const solutionModel = getSolutionModelForItem(item)
            const automaticModel = matchSolutionModel(item.subject, [item.title, item.question, item.correctSolution, item.explanation, ...item.knowledgePoints, ...item.tags].join(' '))
            const reviewStatus = reviewStatusText(item)
            return <article className={`error-card ${expanded ? 'expanded' : ''}`} key={item.id}>
              <div className="error-card-summary">
                <input aria-label={`选择${item.title}`} type="checkbox" checked={selected.has(item.id)} onChange={() => setSelected((current) => { const next = new Set(current); next.has(item.id) ? next.delete(item.id) : next.add(item.id); return next })} />
                <span className={`subject-badge ${subjectStyle[item.subject].className}`}>{subjectStyle[item.subject].short}</span>
                <button className="summary-content" onClick={() => setExpandedId(expanded ? null : item.id)}>
                  <span><strong>{item.title}</strong>{item.analysisMode === 'ai' && <em className="ai-mark"><Sparkles size={12} />AI</em>}</span>
                  <small>{item.source} · {formatDate(item.updatedAt)}</small>
                  <span className="tag-row"><em>{item.mistakeType}</em>{item.knowledgePoints.map((point) => <em key={point}>{point}</em>)}</span>
                </button>
                <span className={`status-pill ${item.mastered ? 'done' : reviewStatus === '今天复习' ? 'due' : ''}`}>{reviewStatus}</span>
                <ChevronRight className={expanded ? 'turn' : ''} size={19} />
              </div>
              {expanded && <div className="error-detail">
                <div className="question-block"><p className="detail-label">原题</p><p>{item.question || '题目见图片'}</p>{item.imageDataUrl && <img src={item.imageDataUrl} alt="错题原图" />}</div>
                <div className="answer-columns">
                  <div><p className="detail-label wrong">我的答案</p><p>{item.studentAnswer || '未记录'}</p></div>
                  <div><p className="detail-label right">正确答案</p><p>{item.correctAnswer}</p></div>
                </div>
                <div className="analysis-box"><div className="analysis-title"><BrainCircuit size={20} /><strong>这道题只记 3 件事</strong></div><div className="recap-grid"><div><span>1</span><p><b>错在哪里</b>{item.rootCause}</p></div><div><span>2</span><p><b>正确做法</b>{item.correctSolution}</p></div><div><span>3</span><p><b>下次提醒</b>{item.improvementAdvice}</p></div></div>{item.explanation && <details className="explanation-more"><summary>需要时查看详细讲解</summary><p>{item.explanation}</p></details>}</div>
                <details className="low-frequency-section">
                  <summary><span><ListChecks size={17} />标准方法：{solutionModel.title}</span><ChevronRight size={17} /></summary>
                  <div className="solution-model-box">
                    <div className="solution-model-heading"><div><ListChecks size={20} /><span><small>标准解题模型 · {solutionModel.category}</small><strong>{solutionModel.title}</strong></span></div><select aria-label="切换标准解题模型" value={item.solutionModelId ?? ''} onChange={(event) => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, solutionModelId: event.target.value || undefined, updatedAt: new Date().toISOString() } : entry))}><option value="">自动匹配：{automaticModel.title}</option>{modelsForSubject(item.subject).map((model) => <option value={model.id} key={model.id}>{model.title}</option>)}</select></div>
                    <p className="model-core"><b>核心方法：</b>{solutionModel.coreMethod}</p>
                    <ol>{solutionModel.steps.map((step, index) => <li key={`${solutionModel.id}-detail-${index}`}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
                    <div className="model-template"><b>作答模板</b><p>{solutionModel.answerTemplate}</p></div>
                    <div className="model-checks"><b>完成后检查：</b>{solutionModel.checks.map((check) => <span key={check}><Check size={13} />{check}</span>)}</div>
                    <button className="model-library-link" onClick={() => { setModelSubject(item.subject); setModelQuery(solutionModel.title); setView('models') }}>查看完整方法库 <ChevronRight size={15} /></button>
                  </div>
                </details>
                {item.variants.length > 0 && <details className="low-frequency-section">
                  <summary><span><Sparkles size={17} />举一反三 · {item.variants.length} 道</span><ChevronRight size={17} /></summary>
                  <div className="variants">{item.variants.map((variant, index) => <details key={`${item.id}-variant-${index}`}><summary><span>{index + 1}</span>{variant.question}</summary><div><p><b>提示：</b>{variant.hint}</p><p><b>答案：</b>{variant.answer}</p></div></details>)}</div>
                </details>}
                <div className="card-actions">
                  <button onClick={() => openEdit(item)}><Edit3 size={16} />编辑</button>
                  <details className="card-more"><summary>更多</summary><div><button onClick={() => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, mastered: !entry.mastered, correctCount: entry.mastered ? 0 : 3, updatedAt: new Date().toISOString() } : entry))}><Check size={16} />{item.mastered ? '恢复复习' : '直接标记掌握'}</button><button onClick={() => reanalyze(item)}><Sparkles size={16} />AI 重新分析</button><button className="danger" onClick={() => removeItem(item.id)}><Trash2 size={16} />删除</button></div></details>
                </div>
              </div>}
            </article>
          })}
        </section>
      </> : <section className="empty-state panel"><Search /><h2>没有找到错题</h2><p>调整筛选条件，或录入一道新的错题。</p><button className="primary" onClick={openCreate}><Plus size={18} />录入错题</button></section>}
    </div>
  }

  const renderModels = () => (
    <div className="page-stack models-page">
      <section className="page-title-row">
        <div><p className="eyebrow">会做一道，也会做一类</p><h1>标准解题模型库</h1><p>收录 {solutionModels.length} 个上海初中语文、数学、英语常见题型的方法、步骤、作答模板和检查清单。</p></div>
      </section>
      <section className="model-intro panel"><span><ListChecks /></span><div><strong>解题模型怎么用？</strong><p>先判断题型，再按标准步骤独立完成；答案不一致时，找出自己从哪一步开始偏离。错题会自动匹配模型，也可以在错题详情中手动切换。</p></div></section>
      <section className="model-toolbar panel">
        <label className="search-box"><Search size={18} /><input value={modelQuery} onChange={(event) => setModelQuery(event.target.value)} placeholder="搜索题型、方法或关键词……" />{modelQuery && <button onClick={() => setModelQuery('')}><X size={16} /></button>}</label>
        <div className="model-subject-tabs"><button className={modelSubject === '全部' ? 'active' : ''} onClick={() => setModelSubject('全部')}>全部 <small>{solutionModels.length}</small></button>{SUBJECTS.map((subject) => <button className={modelSubject === subject ? 'active' : ''} onClick={() => setModelSubject(subject)} key={subject}>{subject} <small>{modelsForSubject(subject).length}</small></button>)}</div>
      </section>
      {filteredModels.length ? <section className="model-grid">
        {filteredModels.map((model) => <article className={`model-card panel ${subjectStyle[model.subject].className}`} key={model.id}>
          <div className="model-card-heading"><span className={`subject-badge ${subjectStyle[model.subject].className}`}>{subjectStyle[model.subject].short}</span><div><small>{model.subject} · {model.category}{model.isGeneral ? ' · 通用兜底' : ''}</small><h2>{model.title}</h2></div></div>
          <div className="model-applicable"><b>适用：</b>{model.applicableTo.map((type) => <span key={type}>{type}</span>)}</div>
          <p className="model-core"><b>核心方法：</b>{model.coreMethod}</p>
          <ol>{model.steps.map((step, index) => <li key={`${model.id}-${index}`}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
          <div className="model-template"><b>作答模板</b><p>{model.answerTemplate}</p></div>
          <div className="model-checks"><b>检查清单</b>{model.checks.map((check) => <span key={check}><Check size={13} />{check}</span>)}</div>
          <details className="model-example"><summary>查看简单示例 <ChevronRight size={15} /></summary><div><b>例题</b><p>{model.example.question}</p><b>思路</b><p>{model.example.outline}</p></div></details>
        </article>)}
      </section> : <section className="empty-state panel"><Search /><h2>没有匹配的解题模型</h2><p>试试题型名称，如“作用题”“方程”“完形填空”。</p><button className="secondary" onClick={() => { setModelQuery(''); setModelSubject('全部') }}>清除筛选</button></section>}
    </div>
  )

  const renderRedo = () => {
    const current = redoQueue[redoIndex]
    const currentModel = current ? getSolutionModelForItem(current) : null
    if (redoQueue.length && redoIndex >= redoQueue.length) return <div className="page-stack"><section className="redo-finish panel"><span><CheckCircle2 /></span><h1>今天的复习完成了</h1><p>做错的题明天再来；做对的题会在 2 天后、1 周后再次出现。连续 3 次独立做对后自动掌握。</p><div><button className="primary" onClick={() => { setRedoQueue([]); setView('home') }}>回到今天</button></div></section></div>
    return <div className="page-stack">
      <section className="page-title-row"><div><p className="eyebrow">每天最多 5 题</p><h1>今日重做</h1><p>先独立完成，再看答案；不用一次清空所有错题。</p></div></section>
      {!current ? <section className="redo-start panel">
        <span className="hero-icon">{dueItems.length ? <RotateCcw /> : <CheckCircle2 />}</span><h2>{dueItems.length ? `今天有 ${Math.min(dueItems.length, 5)} 道题` : '今天没有到期的错题'}</h2><p>{dueItems.length ? '按安排重做即可，大约 5 分钟。' : '可以安心休息，系统会在合适的时间提醒。'}</p>
        {dueItems.length > 0 && <button className="primary large" onClick={startTodayRedo}>开始今日复习 <ChevronRight size={18} /></button>}
        <details className="extra-practice"><summary>我想额外练几道 <ChevronRight size={15} /></summary><div><div className="subject-pills"><button className={redoSubject === '全部' ? 'active' : ''} onClick={() => setRedoSubject('全部')}>全部</button>{SUBJECTS.map((subject) => <button className={redoSubject === subject ? 'active' : ''} key={subject} onClick={() => setRedoSubject(subject)}>{subject}<small>{items.filter((item) => !item.mastered && item.subject === subject).length}</small></button>)}</div><div className="extra-actions"><button className="secondary" onClick={startExtraRedo}>额外练习 5 题</button><button className="text-button" onClick={async () => { try { const { exportRedoDocx } = await import('./lib/exportDocx'); await exportRedoDocx(items.filter((item) => !item.mastered)); notify('DOCX 重做卷已生成') } catch (error) { notify(error instanceof Error ? error.message : '导出失败', 'error') } }}><Printer size={16} />打印重做卷</button></div></div></details>
      </section> : <section className="redo-session">
        <div className="redo-progress"><span>第 {redoIndex + 1} / {redoQueue.length} 题</span><div><i style={{ width: `${((redoIndex + 1) / redoQueue.length) * 100}%` }} /></div><em>{current.subject} · {current.knowledgePoints[0]}</em></div>
        <article className="redo-card panel">
          <div className="redo-question"><span className={`subject-badge ${subjectStyle[current.subject].className}`}>{subjectStyle[current.subject].short}</span><div><h2>{current.title}</h2><p>{current.question || '请根据题目图片作答。'}</p>{current.imageDataUrl && <img src={current.imageDataUrl} alt="错题原图" />}</div></div>
          <div className="paper-lines"><span /><span /><span /><span /></div>
          {!redoRevealed ? <button className="secondary reveal" onClick={() => setRedoRevealed(true)}><Eye size={18} />做完了，看答案</button> : <div className="redo-answer"><p className="detail-label right">正确答案</p><p>{current.correctAnswer}</p><p className="detail-label">关键思路</p><p>{current.correctSolution}</p>{currentModel && <details className="redo-model"><summary><ListChecks size={16} />需要时核对“{currentModel.title}” <ChevronRight size={15} /></summary><ol>{currentModel.steps.map((step, index) => <li key={`${currentModel.id}-redo-${index}`}>{index + 1}. {step}</li>)}</ol><p><b>作答模板：</b>{currentModel.answerTemplate}</p></details>}<div className="grade-actions"><button className="wrong-button" onClick={() => gradeRedo(false)}><X size={18} />还没独立做出</button><button className="right-button" onClick={() => gradeRedo(true)}><Check size={18} />独立做对了</button></div></div>}
        </article>
      </section>}
    </div>
  }

  const renderSettings = () => (
    <div className="page-stack settings-page">
      <section className="page-title-row"><div><p className="eyebrow">数据与能力</p><h1>设置与备份</h1><p>AI 是增强项；即使不开启，错题本仍可离线使用。</p></div></section>
      <section className="settings-grid">
        <article className="panel setting-card wide">
          <div className="setting-heading"><span className="stat-icon violet"><Sparkles /></span><div><h2>AI 自动分析</h2><p>错题先立即保存，AI 在后台补充错因、方法和变式题，不耽误继续使用。</p></div><label className="switch"><input type="checkbox" checked={settings.enabled} onChange={(event) => setSettings({ ...settings, enabled: event.target.checked })} /><span /></label></div>
          <div className="settings-form">
            <label><span>Responses API 地址</span><input value={settings.endpoint} onChange={(event) => setSettings({ ...settings, endpoint: event.target.value })} placeholder="https://api.openai.com/v1/responses" /></label>
            <label><span>模型</span><input value={settings.model} onChange={(event) => setSettings({ ...settings, model: event.target.value })} placeholder="gpt-5.6-luna" /></label>
            <label><span>API Key（仅保留到关闭本次应用）</span><div className="password-box"><input type={showApiKey ? 'text' : 'password'} value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="sk-…" autoComplete="off" /><button onClick={() => setShowApiKey(!showApiKey)}>{showApiKey ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          </div>
          <div className="security-note"><ShieldCheck size={18} /><p><b>密钥保护：</b>API Key 只存于当前会话，不进入错题备份和 GitHub。公共或多人设备请在使用后关闭应用。生产部署建议改用自有服务端代理。</p></div>
        </article>
        <article className="panel setting-card">
          <div className="setting-heading"><span className="stat-icon blue"><Download /></span><div><h2>备份全部学习数据</h2><p>包含错题、重做状态、当前方法专题和练习记录。</p></div></div>
          <button className="secondary full" onClick={() => downloadBackup(items, learningProgress)}><Download size={18} />导出数据备份</button>
        </article>
        <article className="panel setting-card">
          <div className="setting-heading"><span className="stat-icon green"><Upload /></span><div><h2>恢复数据</h2><p>兼容旧备份；新版同时恢复方法练习记录。</p></div></div>
          <input ref={backupInput} hidden type="file" accept="application/json,.json" onChange={(event) => importBackup(event.target.files?.[0])} />
          <button className="secondary full" onClick={() => backupInput.current?.click()}><Upload size={18} />选择备份文件</button>
        </article>
        <article className="panel setting-card wide about-card">
          <div><h2>跨平台构建</h2><p>同一套数据与界面可构建 Windows 安装包和 Android APK，也可作为 PWA 安装使用。</p></div>
          <div className="platform-chips"><span>Windows</span><span>Android APK</span><span>离线可用</span><span>DOCX 导出</span></div>
        </article>
      </section>
    </div>
  )

  return <div className="app-shell">
    <aside className={mobileNav ? 'mobile-open' : ''}>
      <div className="brand"><span><BookOpen /></span><div><strong>沪学错题本</strong><small>会学 · 会改 · 真掌握</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X /></button></div>
      <nav>{navItems.map((entry) => { const Icon = entry.icon; return <button key={entry.key} className={view === entry.key ? 'active' : ''} onClick={() => { if (entry.key === 'redo' && redoIndex >= redoQueue.length) setRedoQueue([]); setView(entry.key); setMobileNav(false) }}><Icon size={20} /><span>{entry.label}</span>{entry.key === 'notebook' && <em>{items.length}</em>}</button> })}</nav>
      <div className="sidebar-tip"><Sparkles size={19} /><div><strong>{dueItems.length ? `今天重做 ${Math.min(dueItems.length, 5)} 道` : activeLearningTopic && !practicedLearningToday ? `今天练：${activeLearningTopic.title}` : '今天已完成'}</strong><p>{dueItems.length ? '用 5 分钟重做，不必一次清空。' : activeLearningTopic && !practicedLearningToday ? '只做当前专题的一个小动作。' : '没有到期任务就安心休息。'}</p></div></div>
      <div className="sidebar-footer">本地优先存储 · v0.2.0</div>
    </aside>
    {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} />}
    <main>
      <header className="topbar"><button className="menu-button" onClick={() => setMobileNav(true)}><Menu /></button><div><span>{new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())}</span><strong>今天只做一小步。</strong></div><button className="quick-add" onClick={openCreate}><Plus size={18} /><span>记错题</span></button></header>
      <div className="page-content">
        {view === 'home' && renderHome()}
        {view === 'notebook' && renderNotebook()}
        {view === 'methods' && <LearningMethodsPage progress={learningProgress} onProgressChange={setLearningProgress} onAction={handleLearningAction} onNotify={notify} />}
        {view === 'models' && renderModels()}
        {view === 'redo' && renderRedo()}
        {view === 'settings' && renderSettings()}
      </div>
    </main>

    {showEditor && <div className="modal-layer" role="dialog" aria-modal="true" aria-label={editingId ? '编辑错题' : '录入错题'}>
      <button className="modal-backdrop" onClick={() => !isAnalyzing && setShowEditor(false)} />
      <section className="editor-modal">
        <div className="modal-heading"><div><p className="eyebrow">{editingId ? '修改错题' : '30 秒录入'}</p><h2>{editingId ? '改一改这道题' : '记一道值得再看的错题'}</h2></div><button onClick={() => setShowEditor(false)} disabled={isAnalyzing}><X /></button></div>
        <div className="editor-body">
          <div className="quick-capture-note"><CheckCircle2 size={18} /><p><b>不用抄整题。</b>拍清楚题目，再用一句话记下错在哪里，就够了。</p></div>
          <label className="form-field subject-field"><span>科目</span><select value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value as ErrorDraft['subject'] })}><option>智能判断</option>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select><small>只拍照时建议手动选科目</small></label>
          <label className="form-field"><span>题目文字（有照片可不填）</span><textarea rows={3} value={draft.question} onChange={(event) => setDraft({ ...draft, question: event.target.value })} placeholder="粘贴题目，或只输入关键条件" /></label>
          <div className="image-upload-row">
            <label className="image-upload"><Camera size={20} /><span>{draft.imageDataUrl ? '更换题目照片' : '拍照记题（最省事）'}</span><input hidden type="file" accept="image/png,image/jpeg,image/webp" capture="environment" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 2 * 1024 * 1024) { notify('图片请控制在 2MB 以内，建议拍照后裁剪题目区域', 'error'); return } const reader = new FileReader(); reader.onload = () => setDraft((current) => ({ ...current, imageDataUrl: String(reader.result) })); reader.readAsDataURL(file) }} /></label>
            {draft.imageDataUrl && <div className="image-preview"><img src={draft.imageDataUrl} alt="题目预览" /><button onClick={() => setDraft({ ...draft, imageDataUrl: undefined })}><X size={15} /></button></div>}
          </div>
          <label className="form-field"><span>错在哪里（一句话，可不填）</span><input value={draft.errorHint} onChange={(event) => setDraft({ ...draft, errorHint: event.target.value })} placeholder="如：看漏条件、去括号漏乘、不会找依据" /></label>
          <details className="advanced-fields" open={showAdvanced} onToggle={(event) => setShowAdvanced(event.currentTarget.open)}><summary>补充信息（平时可以不填） <ChevronRight size={16} /></summary><div>
            <div className="form-grid thirds">
              <label><span>年级</span><select value={draft.grade} onChange={(event) => setDraft({ ...draft, grade: event.target.value })}>{['六年级', '七年级', '八年级', '九年级'].map((grade) => <option key={grade}>{grade}</option>)}</select></label>
              <label><span>来源</span><input value={draft.source} onChange={(event) => setDraft({ ...draft, source: event.target.value })} placeholder="作业、周练……" /></label>
              <label><span>标题</span><input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="留空自动生成" /></label>
            </div>
            <div className="form-grid">
              <label className="form-field"><span>我的错误答案</span><textarea rows={2} value={draft.studentAnswer} onChange={(event) => setDraft({ ...draft, studentAnswer: event.target.value })} placeholder="需要对比时再填" /></label>
              <label className="form-field"><span>正确答案</span><textarea rows={2} value={draft.correctAnswer} onChange={(event) => setDraft({ ...draft, correctAnswer: event.target.value })} placeholder="手边有答案时再填" /></label>
            </div>
          </div></details>
          <div className="analysis-choice"><span className={settings.enabled && apiKey ? 'online' : ''}>{settings.enabled && apiKey ? <Sparkles size={16} /> : <BrainCircuit size={16} />}{settings.enabled && apiKey ? '保存后自动分析整理' : '离线也能自动分类并安排复习'}</span></div>
        </div>
        <div className="modal-footer"><button className="secondary" onClick={() => setShowEditor(false)} disabled={isAnalyzing}>取消</button><button className="primary" onClick={submitDraft} disabled={isAnalyzing}>{isAnalyzing ? <><LoaderCircle className="spin" size={18} />正在整理…</> : <><Check size={18} />保存错题</>}</button></div>
      </section>
    </div>}

    {(isAnalyzing || backgroundAnalyses > 0) && !showEditor && <div className="global-loading"><LoaderCircle className="spin" /><span>{backgroundAnalyses > 0 ? 'AI 正在后台补充分析，不影响继续使用' : 'AI 正在更新分析…'}</span></div>}
    {toast && <div className={`toast ${toast.kind}`}>
      {toast.kind === 'ok' ? <CheckCircle2 size={19} /> : <CircleAlert size={19} />}<span>{toast.text}</span>
    </div>}
  </div>
}

export default App
