import type { Subject } from '../types'

export type LearningCategory = '起步与规划' | '日常学习闭环' | '练习与改错' | '分科学习' | '自学与突破'
export type LearningAppAction = 'new-error' | 'notebook' | 'redo' | 'models'

export interface LearningPractice {
  title: string
  instruction: string
  checklist: string[]
  notePrompt: string
  notePlaceholder: string
  success: string
  appAction?: LearningAppAction
  appActionLabel?: string
}

export interface LearningTopic {
  id: string
  number: number
  title: string
  episodes: number[]
  category: LearningCategory
  subject: Subject | '通用'
  summary: string
  problem: string
  methodSteps: string[]
  practice: LearningPractice
  subjectTips?: Partial<Record<Subject, string>>
}

export const learningCategories: LearningCategory[] = ['起步与规划', '日常学习闭环', '练习与改错', '分科学习', '自学与突破']

export const learningTopics: LearningTopic[] = [
  {
    id: 'topic-01', number: 1, title: '入门与课程公理', episodes: [1, 2], category: '起步与规划', subject: '通用',
    summary: '方法要让学习更省力；一次只养一个习惯，按自己的真实情况执行。',
    problem: '方法看了很多，却同时开工、坚持不住，最后觉得所有方法都没用。',
    methodSteps: ['写出目前最想解决的一个学习困难。', '只选一个最需要的习惯，先练一轮，不同时加码。', '执行困难时检查动机、勇气和目标是否符合实际。', '做不到时主动请父母或老师提供具体监督。'],
    practice: {
      title: '只选一个习惯',
      instruction: '用 3 分钟写清“我现在最想解决什么”，再选本软件中的一个专题作为当前训练。',
      checklist: ['只写了一个具体困难', '选的专题能直接解决这个困难', '暂时没有同时启动第二个习惯'],
      notePrompt: '我的一个困难与选择', notePlaceholder: '如：作业总拖到很晚；先练“作业当考试”。',
      success: '能用一句话说明：我为什么先练这个，而不是同时练很多。',
    },
  },
  {
    id: 'topic-02', number: 2, title: '理清头绪清单', episodes: [3], category: '起步与规划', subject: '通用',
    summary: '动手前先把所有事情列出来，只为心中有数，不排序、不评判。',
    problem: '放学后发呆、拖延，脑子里事情很多，却不知道先从哪里开始。',
    methodSteps: ['每天固定一个开始时间，用一分钟列出所有事情。', '第一遍只列举，不排序，也不考虑能否做完。', '全部列完后再决定先做什么。', '完成一项勾一项，逐渐升级成日程清单。'],
    practice: {
      title: '一分钟清单', instruction: '现在计时一分钟，把今天剩下的事情全部写在纸上或备注里。',
      checklist: ['一分钟内完成列举', '列举时没有排序或反复修改', '开始做第一件后再考虑下一件'],
      notePrompt: '今天清单的第一件事', notePlaceholder: '如：18:30 前完成数学订正。',
      success: '列完后能马上说出“现在只做哪一件”。',
    },
  },
  {
    id: 'topic-03', number: 3, title: '计划', episodes: [4, 5], category: '起步与规划', subject: '通用',
    summary: '计划要解决一个问题，并写清时间、顺序、过关标准和意外预案。',
    problem: '计划只写“复习数学、背英语”，目标模糊，做到哪里都没有完成感。',
    methodSteps: ['先确定要解决的具体问题。', '估算总时间并拆成几个小台阶。', '写出看得见、能检测的过关标准。', '为生病、外出或临时作业留一个替代预案。', '计划执行中不随意改，下一天再优化。'],
    practice: {
      title: '做一张小计划', instruction: '为一个 30～60 分钟能推进的问题写一张最小计划。',
      checklist: ['问题具体到一个知识点或任务', '写了预计时间和执行顺序', '写了可检测的过关标准', '准备了一个意外预案'],
      notePrompt: '今天的过关标准', notePlaceholder: '如：一元一次方程基础题连续做对 8 道。',
      success: '结束时能用结果判断“过关/未过关”，而不是只看坐了多久。',
    },
    subjectTips: { 语文: '把“大阅读”拆成读完一章并写一句概括。', 数学: '把“提高数学”拆成一个题型及连续做对标准。', 英语: '把词汇总量按天拆分，并安排睡前回顾。' },
  },
  {
    id: 'topic-04', number: 4, title: '时间管理', episodes: [6], category: '起步与规划', subject: '通用',
    summary: '给清单打分、排序、画线；只做排在第一位的事，做完再换。',
    problem: '任务很多时每样都碰一下，忙了一晚却没有真正完成一件。',
    methodSteps: ['给清单中的事情按重要和紧急程度打分。', '排序后画一条线，线上必须做，线下允许放弃。', '只做第一件，完成并划掉后再做下一件。', '用运动或换学科调节大脑，不用手机放空。', '低年级可请父母协助排序，但不由父母包办。'],
    practice: {
      title: '排序并画线', instruction: '拿出今天的清单，给每项打 1～100 分并画出“今天必须完成线”。',
      checklist: ['每件事都有重要程度分数', '明确画出了可放弃的线', '开始后只做排名第一的任务'],
      notePrompt: '我今天主动放弃了什么', notePlaceholder: '如：暂不整理书架，把时间留给明天要交的作业。',
      success: '线上任务完成，线下没做也不内疚。',
    },
    subjectTips: { 语文: '整块自由时间可放在上午做阅读与背诵。', 数学: '需要持续思考的题可放在晚上安静时段。', 英语: '词汇和朗读可绑在睡前、起床后等固定动作上。' },
  },
  {
    id: 'topic-05', number: 5, title: '晨读', episodes: [7], category: '日常学习闭环', subject: '通用',
    summary: '从每天 5 分钟开始，把晨读养成一天的发动机，再逐步延长。',
    problem: '早晨时间被睡过去，背诵和朗读总被挤到一天最后。',
    methodSteps: ['先比原来早起一点，不一开始追求半小时。', '闹钟响后把起床拆成拿衣服、翻身、下床等小动作。', '前期只读感兴趣的内容，每天 5 分钟。', '稳定后再加入单词、课文和经典背诵。', '提前和家人约定必要的叫醒与监督方式。'],
    practice: {
      title: '5 分钟晨读', instruction: '今晚把材料放到桌上，明早只完成 5 分钟朗读，不额外加任务。',
      checklist: ['睡前已经摆好材料', '闹钟后直接开始小动作起床', '真实朗读满 5 分钟'],
      notePrompt: '明早要读的材料', notePlaceholder: '如：英语课文第 2 段＋古诗一首。',
      success: '连续一轮都能轻松开始，再考虑延长时间。',
    },
    subjectTips: { 语文: '读课文、古诗文或自己感兴趣的经典。', 英语: '朗读本课单词、句子和短课文，注意发音。' },
  },
  {
    id: 'topic-06', number: 6, title: '阅读', episodes: [8], category: '日常学习闭环', subject: '通用',
    summary: '每天固定半小时读纸质书；泛读求流畅，精读才带问题和批注。',
    problem: '阅读被短视频、有声内容代替，或一遇到生字就停，始终读不进去。',
    methodSteps: ['固定一个安静时段和阅读角落。', '从老师推荐或经过时间筛选的书中选一本感兴趣的。', '泛读时保持流畅，个别生字先跳过。', '精读时带问题、批注，并与他人交流。', '把手机和电视放远，不让被动信息打断。'],
    practice: {
      title: '30 分钟完整阅读', instruction: '选一本正在读的书，手机放远，完整读 30 分钟。',
      checklist: ['阅读前把手机和干扰物移开', '泛读时没有因个别生字频繁停下', '读完能说出一件印象最深的事'],
      notePrompt: '读完留下的一句话', notePlaceholder: '写下一个情节、观点或你想继续追的问题。',
      success: '完成一个不被打断的阅读时段，并愿意下次接着读。',
    },
  },
  {
    id: 'topic-07', number: 7, title: '预习', episodes: [9, 10], category: '日常学习闭环', subject: '通用',
    summary: '每天不到 10 分钟，先知道明天学什么、哪里不会、可能怎么考。',
    problem: '上课第一次接触新内容，细节听不见、重点抓不住，只能课后重新学。',
    methodSteps: ['前一天快速浏览第二天的新课。', '完成各科最低动作，并标出卡住的位置。', '结合课后问题或往年试卷，判断可能考什么。', '形成一个明确问题，第二天带着问题听课。', '基础欠账过多时先补旧知识，不强行超前。'],
    practice: {
      title: '10 分钟预习一课', instruction: '从明天的一门课中选一课，做完最低动作，并留下一个问题。',
      checklist: ['知道明天具体要学什么', '完成了所选学科的最低预习动作', '标出一个不懂点或可能考点'],
      notePrompt: '明天带进课堂的问题', notePlaceholder: '如：去括号时负号为什么要改变括号内每一项？',
      success: '上课前能说出“我要从这节课找哪个答案”。',
    },
    subjectTips: { 语文: '现代文通读并查生字词；文言文先试译、再看注释、最后标重点。', 数学: '快速看新知识，马上做例题或基础题，记录卡住的步骤。', 英语: '先认识下一课单词的读音和意思，不要求提前会听写。' },
  },
  {
    id: 'topic-08', number: 8, title: '听课', episodes: [11], category: '日常学习闭环', subject: '通用',
    summary: '带着预习问题听课，只记关键词、重难点、考点和疑问，下课马上解决。',
    problem: '课堂上忙着抄满笔记，真正的思路没听到；疑问拖到周末已经忘了。',
    methodSteps: ['预备铃后摆好课本、文具和笔记本，提前进入状态。', '把预习问题当成本节课的任务。', '笔记只记关键词、重难点、考点、积累和质疑。', '不大量重复课本原文，用颜色标出考点。', '下课趁思路还在，马上找老师解决疑问。'],
    practice: {
      title: '带一个问题进课堂', instruction: '下一节课前写一个问题；课中只记录答案关键词，课后确认是否解决。',
      checklist: ['课前已经写下一个问题', '课堂笔记使用关键词而非整段抄写', '下课前确认问题已解决或已去求助'],
      notePrompt: '课堂带回来的答案', notePlaceholder: '写 1～3 个关键词即可。',
      success: '这一节课结束时，至少关掉一个课前问题。',
    },
  },
  {
    id: 'topic-09', number: 9, title: '作业', episodes: [12, 13, 14], category: '日常学习闭环', subject: '通用',
    summary: '先判断作业要解决什么问题，再像考试一样独立、限时、无干扰地完成。',
    problem: '边做边翻书、查答案、聊天，耗时很长，却没有形成考试能力。',
    methodSteps: ['回家优先启动作业，先列出各科任务。', '判断每项作业要训练的知识或能力。', '桌上只放当科材料，用 25 分钟专注、5 分钟休息。', '像考试一样独立完成，做完后再查资料和对答案。', '完成标准是自己能向同学讲清楚。'],
    practice: {
      title: '把一项作业当考试', instruction: '选择今天一项作业，清空桌面，设定 25 分钟，独立完成后再核对。',
      checklist: ['开始前说清这项作业练什么', '完成过程中没有翻答案或切换学科', '做完后才核对并处理错误'],
      notePrompt: '这项作业真正解决了什么', notePlaceholder: '如：练熟分数混合运算的运算顺序。',
      success: '能在不看答案的情况下向别人讲清其中一道代表题。',
    },
  },
  {
    id: 'topic-10', number: 10, title: '做题习惯', episodes: [15], category: '日常学习闭环', subject: '通用',
    summary: '读题就开始做题：圈关键词、推出一级结论、限时独立完成、每一步就地检查。',
    problem: '题目会做却看漏条件、步骤跳跃、到最后才发现前面已经算错。',
    methodSteps: ['读题时圈关键词，并记住每个信号。', '读到条件就顺手推出一级结论。', '判断题目在考什么、最容易诱导什么错误。', '设合理时限，完成前不看答案。', '步骤界限分明，每做一步就检查一步。'],
    practice: {
      title: '一道题的标准动作', instruction: '从现有错题中挑一道，严格按“圈词—推论—限时—步检”重做。',
      checklist: ['圈出了关键词和限制条件', '在题旁写出了至少一个一级结论', '独立完成且每一步就地检查'],
      notePrompt: '这道题最容易让我掉进什么坑', notePlaceholder: '如：看到“至少”却按“恰好”计算。',
      success: '不靠最后大检查，也能在过程中发现并修正问题。',
      appAction: 'redo', appActionLabel: '从错题开始练',
    },
  },
  {
    id: 'topic-11', number: 11, title: '参考书', episodes: [16], category: '日常学习闭环', subject: '通用',
    summary: '先有问题再用参考书；它是按需取用的资源，不是必须从头做完的任务。',
    problem: '书买了很多产生压力，或者不管自身问题，从第一页机械做到最后一页。',
    methodSteps: ['先听自己任课老师的推荐。', '写清要解决的问题，再决定用哪一本、哪一部分。', '自学选框架清楚的书，刷题选答案准确详细的书。', '基础问题少量多次；专项问题集中挑同类题。', '考前用套卷检测，不以“做完整本”为目标。'],
    practice: {
      title: '带一个问题翻参考书', instruction: '先写问题，再只打开能解决它的章节，完成最小一组练习。',
      checklist: ['翻书前已经写清具体问题', '只使用与问题直接相关的章节', '做完后圈出仍不会的题'],
      notePrompt: '参考书今天帮我解决了什么', notePlaceholder: '如：分清了绝对值的两个常见分类情况。',
      success: '合上书后问题变小或被解决，而不是只留下“做了几页”。',
    },
  },
  {
    id: 'topic-12', number: 12, title: '刷题三部曲', episodes: [17, 18, 19], category: '练习与改错', subject: '通用',
    summary: '先判断自己在得分、专项还是归纳关，再用对应练法，不混刷。',
    problem: '基础题、专项题、难题混在一起刷，题量很大，却不知道究竟练成了什么。',
    methodSteps: ['得分过关：基础题每天一小组，必须出现一组全对。', '专项过关：用整块时间集中练同一中档题型，直到见题能动笔。', '归纳过关：研究难题答案，总结高频切入点，再每天独立做一道。', '大考前用真题暴露板块，再回参考书找同类题清单。', '完成前一关再进后一关，避免混淆错误原因。'],
    practice: {
      title: '先判断自己在哪一关', instruction: '选一个薄弱点，只选得分、专项、归纳中的一关，完成对应最小练习。',
      checklist: ['已经明确今天只练哪一关', '题目难度与这一关匹配', '核对后按规则继续或停止'],
      notePrompt: '今天的关卡与结果', notePlaceholder: '如：得分过关；10 道计算题第 2 组全对。',
      success: '能说明这组题是在拿稳基础分、练熟题型，还是归纳难题方法。',
      appAction: 'redo', appActionLabel: '用现有错题练一组',
    },
    subjectTips: { 语文: '难题归纳时总结答案中的高频要点和文本依据。', 数学: '基础计算走得分过关，中档题型走专项，难题走归纳。', 英语: '词汇语法可得分过关，阅读题型可专项过关。' },
  },
  {
    id: 'topic-13', number: 13, title: '改错与改错本', episodes: [20, 21], category: '练习与改错', subject: '通用',
    summary: '错题先分类，再遮住答案独立重做；只留下典型题，并写一句规律。',
    problem: '讲评时抄满答案，错题本很厚却从不重做，同类错误仍不断出现。',
    methodSteps: ['先分清记忆、阅读理解、过失丢分、好题、综合题或作文。', '讲评只记自己没想到的关键词，不照抄完整答案。', '课间或当晚遮住答案，完整独立重做。', '仍不会就第二天求助，并找变式题再独立做。', '改错本只筛选典型题，考前必须回看。'],
    practice: {
      title: '真正改完一道错题', instruction: '打开一道未掌握错题，先分类，再遮住答案完整重做并留一句规律。',
      checklist: ['说清了错误属于哪一类', '没有看答案，完整重做原题', '写下了下次可直接执行的一句提醒'],
      notePrompt: '这类题的一句话规律', notePlaceholder: '如：去括号前先把括号外符号圈出来。',
      success: '原题能独立做出；若仍不会，已经形成明确求助问题。',
      appAction: 'notebook', appActionLabel: '打开我的错题',
    },
  },
  {
    id: 'topic-14', number: 14, title: '复习', episodes: [22], category: '练习与改错', subject: '通用',
    summary: '每天清点收获、重复记忆、关掉疑问；考前只抓错题与能拿到的分。',
    problem: '平时学完不回顾，问题一直拖；考前才大量刷题、押题，越复习越慌。',
    methodSteps: ['每晚用 5 分钟清点当天学到的内容。', '当天记一次，周末再重复一次。', '当天疑问当天解决，不留到第二天。', '考前翻改错本、总结和导图，不盲目上难题。', '准备一张 A4 注意事项清单，减少非知识失分。'],
    practice: {
      title: '晚间 5 分钟清点', instruction: '合上书，回忆今天的知识、记忆内容和一个疑问，再打开材料核对。',
      checklist: ['合书说出了今天的主要收获', '重复了一项需要记忆的内容', '当天疑问已解决或已安排明确求助'],
      notePrompt: '今天真正带走的 3 件事', notePlaceholder: '写关键词即可：一个知识点、一个记忆点、一个提醒。',
      success: '睡前心中有数，没有模糊问题被无期限拖延。',
      appAction: 'notebook', appActionLabel: '查看今天的错题',
    },
  },
  {
    id: 'topic-15', number: 15, title: '中途小结', episodes: [23], category: '练习与改错', subject: '通用',
    summary: '停下来把方法串成地图，判断自己当前缺哪一步，然后仍只练一个。',
    problem: '方法越学越多、头绪越来越乱，表面很努力，实际不知道当前主线。',
    methodSteps: ['回顾方法是否真正提高效率。', '检查自己是否同时贪多培养多个习惯。', '串起预习、听课、作业、改错和复习闭环。', '判断刷题目前处于得分、专项还是归纳关。', '从地图中选一个最容易落实的动作继续。'],
    practice: {
      title: '画一张学习方法地图', instruction: '在纸上写出“预习→听课→作业→改错→复习”，圈出现在最弱的一环。',
      checklist: ['画出了完整学习闭环', '只圈出一个最弱环节', '为这个环节选了一个具体专题'],
      notePrompt: '我下一轮只练什么', notePlaceholder: '如：先练预习，每天只留下一个课堂问题。',
      success: '面对很多方法时，仍能明确下一步只做什么。',
    },
  },
  {
    id: 'topic-16', number: 16, title: '语文', episodes: [24, 25, 26], category: '分科学习', subject: '语文',
    summary: '抓住课本，长期坚持阅读、背诵经典和写作，把积累马上用起来。',
    problem: '只靠刷阅读题临时提分，课本没咬透，积累与写作彼此分离。',
    methodSteps: ['寒暑假通读教材，上课前查清生字词和文言词义。', '课堂做批注，记录老师不会重复讲的观点。', '每周总结字词、修辞、文言用法和写作心得。', '背诵先通读，再分段，抓每段开头提示。', '遇到好词、好句、好结构，尽快用于下一次写作。', '写作按审题立意、列纲、选例、成文、修改推进。'],
    practice: {
      title: '语文一课一练', instruction: '从本周课文中选一篇，完成“一个字词＋一个阅读要点＋一个可用于写作的积累”。',
      checklist: ['查清一个生字词或文言词义', '用自己的话概括一个阅读要点', '摘录并仿用一个好句或结构'],
      notePrompt: '我今天积累并会用的内容', notePlaceholder: '写出摘录，以及你准备把它用在哪篇作文里。',
      success: '课本内容不只看懂，还留下可背、可答题、可写作的成果。',
      appAction: 'models', appActionLabel: '查看语文解题模型',
    },
  },
  {
    id: 'topic-17', number: 17, title: '数学', episodes: [27, 28, 29], category: '分科学习', subject: '数学',
    summary: '先独立思考，再求助；基础题练到全对，几何先通思路，代数每步检查。',
    problem: '一不会就看答案或等老师讲，形成依赖；“粗心”反复出现却不训练。',
    methodSteps: ['作业和练习先独立完成，不立即查答案。', '难题先给自己约 10 分钟探索，再带着问题求助。', '课堂老师出题时马上动笔，不等现成过程。', '用得分过关把基础题练到又快又全对。', '几何先在图上打通思路再书写；代数一步一检查。', '上课只批注思路，课后再整理成体系。'],
    practice: {
      title: '10 分钟自主解题', instruction: '选一道当前有难度的数学题，独立探索 10 分钟；求助后必须找同类题再做。',
      checklist: ['没有先看答案或问人', '草稿保留了真实探索过程', '每个代数步骤已检查或几何思路已画清', '求助后独立完成了一道同类题'],
      notePrompt: '我卡住的第一步与突破口', notePlaceholder: '如：不会把文字条件转成等量关系；突破口是先设总量。',
      success: '不以“听懂答案”为结束，而以独立做出同类题为结束。',
      appAction: 'models', appActionLabel: '查看数学解题模型',
    },
  },
  {
    id: 'topic-18', number: 18, title: '英语', episodes: [30, 31], category: '分科学习', subject: '英语',
    summary: '把英语渗透进碎片时间，以读音记词，连珠背诵，听说读写一起练。',
    problem: '单词只靠逐字母死背，背完不回顾；课文会背却不会默写和使用。',
    methodSteps: ['用单词小本承接课间、排队等碎片时间。', '新词向前推进，同时反复筛选前几天不熟的词。', '先学读音和拼读规律，靠发音帮助拼写。', '课文逐句叠加背诵，背完立即默写。', '阅读按初读大意、查词逐句、再次通读三遍。', '积累的词句及时分类并用于作文。'],
    practice: {
      title: '5 个词＋1 个句子', instruction: '用读音记 5 个新词，回顾旧词，再把其中至少一个词用于句子并默写。',
      checklist: ['新词先读准再记拼写', '回顾并筛掉已经熟练的旧词', '完成一个句子或短课文片段默写'],
      notePrompt: '今天仍不熟的词句', notePlaceholder: '只留下未过关内容，明天继续筛选。',
      success: '不是“看过”，而是能脱离材料说出、写出并用于句子。',
      appAction: 'models', appActionLabel: '查看英语解题模型',
    },
  },
  {
    id: 'topic-19', number: 19, title: '集体学习', episodes: [32, 33], category: '自学与突破', subject: '通用',
    summary: '把学校、家庭和老师当成资源，遵守共同节奏，并主动提出自己的问题与需求。',
    problem: '对规则和老师先产生抵触，或者被动等父母来管，白白损失集体资源。',
    methodSteps: ['先守住课堂、作业和学校流程，降低学习成本。', '远离会持续破坏学习氛围的干扰。', '把老师评价当成一把可参考的尺子。', '主动向父母说明计划、环境和帮助需求。', '在补习或答疑中主动提问，不被动跟流程。'],
    practice: {
      title: '主动使用一次资源', instruction: '选一个真实困难，向老师、同学或父母提出一次具体而可回答的请求。',
      checklist: ['请求对应一个具体学习问题', '说清自己已经独立做过什么', '记录了对方给出的下一步'],
      notePrompt: '我主动索取了什么帮助', notePlaceholder: '如：请老师确认我对这道几何题辅助线的想法。',
      success: '得到一个能继续执行的答案、资源或环境支持。',
    },
  },
  {
    id: 'topic-20', number: 20, title: '基础薄弱时的突破', episodes: [34], category: '自学与突破', subject: '通用',
    summary: '不盯全部旧账，先拿稳一科前 80% 的基础分，用一次胜仗找回信心。',
    problem: '漏洞很多时想一次补完，越补越绝望；每科都碰一点，没有任何成功体验。',
    methodSteps: ['选一门学科，把分数拆成基础部分和难题部分。', '先用得分过关拿稳前 80% 的可得分。', '周末或假期每科只突破一个具体点。', '围绕下一次考试补会遇到的漏洞，不漫无边际补旧账。', '保持一条主线，先打一场看得见的小胜仗。'],
    practice: {
      title: '打一场小胜仗', instruction: '从下一次要考的内容中选一组基础题，直到出现一组全对。',
      checklist: ['选的是近期会考的基础内容', '题量小而且目标是全对', '错误处理后又完成了一组'],
      notePrompt: '这次小胜仗的数据', notePlaceholder: '如：分数计算第 3 组 10/10，全对用时 8 分钟。',
      success: '留下一个真实的“我已经能拿到这部分分数”的证据。',
      appAction: 'redo', appActionLabel: '从基础错题开始',
    },
  },
  {
    id: 'topic-21', number: 21, title: '中等水平突破', episodes: [35], category: '自学与突破', subject: '通用',
    summary: '不要门门平均用力，先把一科一个板块做透，体验一次高质量过关。',
    problem: '每科都按部就班但长期停在中间水平，没有任何板块做到真正扎实。',
    methodSteps: ['选一科并锁定下一次考试的一个主要板块。', '基础错误用得分过关，中档错误用专项过关，难题用归纳过关。', '其他学科保持原节奏，集中火力做透这一块。', '用套卷或小测检测，连单位、表达等小失分也处理。', '把“完全过关”的标准迁移到下一板块。'],
    practice: {
      title: '一个板块冲过关', instruction: '选下一次考试中的一个小板块，做一组限时检测，并处理每一处分数损失。',
      checklist: ['目标具体到一个章节或题型', '按考试状态独立限时完成', '每个失分都归入得分、专项或归纳关'],
      notePrompt: '距离满分还差哪一步', notePlaceholder: '如：一次函数图像会做，但自变量范围表达不规范。',
      success: '能明确剩余差距，并马上知道下一组题该怎么练。',
      appAction: 'redo', appActionLabel: '用错题检测板块',
    },
  },
  {
    id: 'topic-22', number: 22, title: '高水平继续提升', episodes: [36], category: '自学与突破', subject: '通用',
    summary: '把空间留给薄弱和难点，从做题人变成出题人，同时守住语文、运动和心态。',
    problem: '优势学科重复刷熟题，薄弱处不愿碰；只会答题，却看不出出题人的设计。',
    methodSteps: ['向父母和老师说明计划，为真正自学争取空间。', '专挑最薄弱、最不愿学或最偏的点。', '尝试自己出题、改题、点评试卷陷阱。', '把语文和体育作为长期能力认真投入。', '主动承担集体工作，保持友善与稳定心态。', '升学前利用假期超前探索新内容。'],
    practice: {
      title: '从做题人变成出题人', instruction: '从一道熟题出发，改一个条件，设计一道新题并写出命题意图。',
      checklist: ['改动后题目仍然成立且能求解', '写清这道题想考哪个知识点', '写出一个容易诱发的错误'],
      notePrompt: '我的命题意图', notePlaceholder: '如：考查分类讨论；故意不给参数正负性，防止只写一种情况。',
      success: '能站在出题人角度解释“为什么这样给条件、为什么这样设坑”。',
      appAction: 'new-error', appActionLabel: '把好题存入错题本',
    },
  },
  {
    id: 'topic-23', number: 23, title: '九步自学操作法', episodes: [37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47], category: '自学与突破', subject: '通用',
    summary: '以下一次考试为目标，列举、删除、计划、布置环境、定标准、拆台阶、求助、管理精力并适度超前。',
    problem: '知道应该自学，却总在“从哪里开始、怎么坚持、怎样算学会”三个地方卡住。',
    methodSteps: ['起身：想清自学价值，承认会拖延，用流程绕开。', '列举：以下一次考试为目标，把具体项目全部写在一张纸上。', '删除：删掉无关、不适合自学和当前办不到的项目。', '计划：区分每日流程项与顺序突破项，总时间打折留弹性。', '环境：和父母约定帮助边界，隔离手机和无效打扰。', '过关：为每项设略高于现状且不随意更改的标准。', '台阶：先梳理、再简单题、再过关、再难题；硬骨头单开专题。', '求助：独立探索约 10 分钟，求助后以变式题独立做出结束。', '精力与超前：专注期只做一件事，规律运动；假期补上探索新课这一步。'],
    practice: {
      title: '做一张九步自学卡', instruction: '为下一次考试选一个小项目，今天先完成“列举—删除—标准—第一台阶”。',
      checklist: ['项目具体到章节或题型', '主动删掉至少一个当前不该做的项目', '写了可检测且略高于现状的过关标准', '拆出了今天马上能做的第一台阶'],
      notePrompt: '我的自学卡', notePlaceholder: '目标／保留项目／删掉什么／过关标准／今天第一步。',
      success: '关闭软件后能立即开始第一步，而不是继续研究计划本身。',
    },
    subjectTips: { 语文: '先读懂课文，再了解作者与相关作品，最后写一小段随笔。', 数学: '看懂概念就做题，教材习题后用基础参考书推进，再用另一组题过关。', 英语: '把超前学习主要落在每日词汇，作为流程化项目固定执行。' },
  },
]

export const quickStartTopics = [
  { label: '每天不知道先做什么', topicId: 'topic-02' },
  { label: '计划总是执行不下去', topicId: 'topic-03' },
  { label: '写作业拖拉、总分心', topicId: 'topic-09' },
  { label: '会做却总是丢分', topicId: 'topic-10' },
  { label: '错题改了还会错', topicId: 'topic-13' },
  { label: '想系统学会自学', topicId: 'topic-23' },
] as const

export function getLearningTopic(topicId?: string): LearningTopic | undefined {
  return learningTopics.find((topic) => topic.id === topicId)
}

export function episodeLabel(episodes: number[]): string {
  if (episodes.length === 1) return `第 ${episodes[0]} 集`
  const consecutive = episodes.every((episode, index) => index === 0 || episode === episodes[index - 1] + 1)
  return consecutive ? `第 ${episodes[0]}～${episodes.at(-1)} 集` : `第 ${episodes.join('、')} 集`
}
