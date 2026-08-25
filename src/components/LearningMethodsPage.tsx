import { useEffect, useMemo, useState } from 'react'
import {
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Compass,
  ExternalLink,
  Target,
} from 'lucide-react'
import {
  activateLearningTopic,
  completeTopicPractice,
  completedTopicIds,
  practicedOnDate,
  PRACTICE_ROUND_SIZE,
  roundProgressForTopic,
} from '../lib/learningProgress'
import {
  episodeLabel,
  getLearningTopic,
  learningCategories,
  learningTopics,
  quickStartTopics,
  type LearningAppAction,
  type LearningTopic,
} from '../lib/learningMethods'
import type { LearningProgress, Subject } from '../types'

interface LearningMethodsPageProps {
  progress: LearningProgress
  onProgressChange: (progress: LearningProgress) => void
  onAction: (action: LearningAppAction, subject?: Subject | '通用') => void
  onNotify: (text: string) => void
}

const subjectClass: Record<Subject | '通用', string> = {
  通用: 'general',
  语文: 'chinese',
  数学: 'math',
  英语: 'english',
}

function TopicMethodDetails({ topic, compact = false }: { topic: LearningTopic; compact?: boolean }) {
  return <div className={compact ? 'topic-method compact' : 'topic-method'}>
    <div>
      <h4>标准方法</h4>
      <ol>{topic.methodSteps.map((step, index) => <li key={`${topic.id}-method-${index}`}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
    </div>
    {topic.subjectTips && <div className="subject-practice-tips">
      <h4>三科怎么落地</h4>
      {(['语文', '数学', '英语'] as Subject[]).map((subject) => topic.subjectTips?.[subject]
        ? <p key={`${topic.id}-${subject}`}><b className={subjectClass[subject]}>{subject}</b>{topic.subjectTips[subject]}</p>
        : null)}
    </div>}
    <div className="topic-practice-preview">
      <span><Target size={16} />立即练：{topic.practice.title}</span>
      <p>{topic.practice.instruction}</p>
      <small><b>完成标准：</b>{topic.practice.success}</small>
    </div>
  </div>
}

export function LearningMethodsPage({ progress, onProgressChange, onAction, onNotify }: LearningMethodsPageProps) {
  const activeTopic = getLearningTopic(progress.activeTopicId)
  const [checkedItems, setCheckedItems] = useState<string[]>([])
  const [note, setNote] = useState('')
  const todayRecord = activeTopic ? practicedOnDate(progress, activeTopic.id) : undefined
  const activeCount = activeTopic ? roundProgressForTopic(progress, activeTopic.id) : 0
  const completedCount = completedTopicIds(progress).length

  useEffect(() => {
    setCheckedItems(todayRecord?.checkedItems ?? [])
    setNote(todayRecord?.note ?? '')
  }, [activeTopic?.id, todayRecord?.id, todayRecord?.completedAt])

  const groupedTopics = useMemo(() => learningCategories.map((category) => ({
    category,
    topics: learningTopics.filter((topic) => topic.category === category),
  })), [])

  const selectTopic = (topicId: string) => {
    onProgressChange(activateLearningTopic(progress, topicId))
    window.scrollTo({ top: 0, behavior: 'smooth' })
    onNotify('已设为当前专题，接下来只练这一个')
  }

  const toggleCheck = (item: string) => {
    setCheckedItems((current) => current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item])
  }

  const completePractice = () => {
    if (!activeTopic) return
    if (!activeTopic.practice.checklist.every((item) => checkedItems.includes(item))) {
      onNotify('先完成并勾选今天的 3～4 个动作')
      return
    }
    onProgressChange(completeTopicPractice(progress, activeTopic.id, checkedItems, note))
    onNotify(todayRecord ? '今天的练习记录已更新' : '今天这一小步完成了')
  }

  return <div className="page-stack methods-page">
    <section className="page-title-row">
      <div><p className="eyebrow">方法必须落到练习</p><h1>学习方法训练</h1><p>23 个专题覆盖全部 47 集。一次只练一个专题，每次只做一个小动作，练满 7 次算一轮。</p></div>
      <div className="method-summary-chip"><strong>{completedCount}</strong><span>已完成专题</span><small>不要求连续打卡</small></div>
    </section>

    {!activeTopic ? <section className="method-welcome panel">
      <span className="method-hero-icon"><Compass /></span>
      <div><p className="eyebrow">先解决最影响你的问题</p><h2>现在只选一个，不要把 23 个专题一起学</h2><p>选择后，首页每天只提醒这一项。什么时候练完一轮，再换下一个。</p></div>
      <div className="quick-topic-grid">
        {quickStartTopics.map((entry) => <button key={entry.topicId} onClick={() => selectTopic(entry.topicId)}><span>{entry.label}</span><ChevronRight size={17} /></button>)}
      </div>
    </section> : <section className={`active-method panel ${subjectClass[activeTopic.subject]}`}>
      <div className="active-method-heading">
        <div className="method-number">{activeTopic.number}</div>
        <div><p className="eyebrow">当前只练这一个 · {episodeLabel(activeTopic.episodes)}</p><h2>{activeTopic.title}</h2><p>{activeTopic.summary}</p></div>
        <span className={`method-subject ${subjectClass[activeTopic.subject]}`}>{activeTopic.subject}</span>
      </div>

      <div className="practice-round">
        <div><strong>{activeCount}/{PRACTICE_ROUND_SIZE}</strong><span>{activeCount >= PRACTICE_ROUND_SIZE ? '已完成一轮' : '次真实练习'}</span></div>
        <div className="practice-dots" aria-label={`已完成 ${activeCount} 次练习`}>{Array.from({ length: PRACTICE_ROUND_SIZE }, (_, index) => <i className={index < activeCount ? 'done' : ''} key={`${activeTopic.id}-round-${index}`} />)}</div>
        <small>{todayRecord ? '今天已练，可以更新记录' : '不必连续；实际做过才记录'}</small>
      </div>

      <div className="active-method-grid">
        <details className="method-why">
          <summary><BookOpenCheck size={18} /><span><b>先看方法</b>解决：{activeTopic.problem}</span><ChevronRight size={17} /></summary>
          <TopicMethodDetails topic={activeTopic} />
        </details>

        <section className="daily-method-practice">
          <div className="practice-heading"><span><Target /></span><div><p className="eyebrow">今天立即练</p><h3>{activeTopic.practice.title}</h3></div>{todayRecord && <em><CheckCircle2 size={15} />今天已完成</em>}</div>
          <p className="practice-instruction">{activeTopic.practice.instruction}</p>
          {activeTopic.practice.appAction && <button className="practice-app-action" onClick={() => onAction(activeTopic.practice.appAction!, activeTopic.subject)}>{activeTopic.practice.appActionLabel}<ExternalLink size={15} /></button>}
          <div className="practice-checklist">
            {activeTopic.practice.checklist.map((item) => {
              const checked = checkedItems.includes(item)
              return <button className={checked ? 'checked' : ''} onClick={() => toggleCheck(item)} key={`${activeTopic.id}-${item}`}>{checked ? <CheckCircle2 size={19} /> : <Circle size={19} />}<span>{item}</span></button>
            })}
          </div>
          <label className="practice-note"><span>{activeTopic.practice.notePrompt} <small>（一句话，可不填）</small></span><textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder={activeTopic.practice.notePlaceholder} /></label>
          <div className="practice-finish"><p><b>完成标准：</b>{activeTopic.practice.success}</p><button className="primary" onClick={completePractice} disabled={!activeTopic.practice.checklist.every((item) => checkedItems.includes(item))}><Check size={17} />{todayRecord ? '更新今天记录' : '完成今天练习'}</button></div>
        </section>
      </div>
    </section>}

    <details className="method-library panel" open={!activeTopic}>
      <summary><div><p className="eyebrow">完整方法库</p><h2>全部 23 个专题</h2><span>每个专题都有标准方法和立即练习；需要时再展开，不要求按顺序学。</span></div><ChevronRight size={20} /></summary>
      <div className="method-category-list">
        {groupedTopics.map((group) => <section key={group.category}>
          <div className="method-category-heading"><h3>{group.category}</h3><span>{group.topics.length} 个专题</span></div>
          <div className="topic-library-grid">
            {group.topics.map((topic) => {
              const isActive = topic.id === activeTopic?.id
              const count = roundProgressForTopic(progress, topic.id)
              return <details className={`topic-library-card ${isActive ? 'active' : ''}`} key={topic.id}>
                <summary>
                  <span className="topic-index">{topic.number}</span>
                  <div><small>{episodeLabel(topic.episodes)} · {topic.subject}</small><strong>{topic.title}</strong><p>{topic.summary}</p></div>
                  <span className="topic-card-status">{isActive ? '正在练' : count >= PRACTICE_ROUND_SIZE ? '已完成' : count ? `${count}/7` : ''}</span>
                  <ChevronRight size={17} />
                </summary>
                <div className="topic-library-body">
                  <p className="topic-problem"><b>针对问题：</b>{topic.problem}</p>
                  <TopicMethodDetails topic={topic} compact />
                  <button className={isActive ? 'secondary' : 'primary'} onClick={() => selectTopic(topic.id)} disabled={isActive}>{isActive ? '当前正在练这个专题' : activeTopic ? '切换为当前专题' : '开始练这个专题'}</button>
                </div>
              </details>
            })}
          </div>
        </section>)}
      </div>
    </details>
  </div>
}
