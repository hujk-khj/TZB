/**
 * Mock 数据服务
 * 仅用于前端独立预览：接口路径、方法、返回结构与真实后端保持一致。
 * 关闭方式：common/api.js 中 CONFIG.useMock = false
 */

const clone = data => JSON.parse(JSON.stringify(data))

const delay = (data, ms = 220) => new Promise(resolve => {
  setTimeout(() => resolve(clone(data)), ms)
})

// ---------------- 总览 ----------------
const OVERVIEW = {
  updatedAt: '20:15',
  village: '青山村',
  stats: [
    { key: 'people', label: '在册守护对象', value: 128, unit: '人', color: '#0f9d8a', foot: '独居老人 62 · 留守儿童 41 · 慢病 25' },
    { key: 'devices', label: '在线终端', value: 116, unit: '台', color: '#3b82f6', foot: '在线率 90.6% · 3 台待巡检' },
    { key: 'alerts', label: '今日预警', value: 7, unit: '条', color: '#e0484d', foot: '高危 1 · 中危 2 · 低危 4' },
    { key: 'response', label: '平均响应时长', value: '2.4', unit: '分钟', color: '#e0951c', foot: '较上周下降 18% · 目标 ≤3 分钟' }
  ],
  crowd: [
    { key: 'elder', label: '独居 / 空巢老人', count: 62, total: 128, color: '#0f9d8a', note: '重点监测跌倒与用药' },
    { key: 'child', label: '留守儿童', count: 41, total: 128, color: '#3b82f6', note: '关注情绪与就学状态' },
    { key: 'chronic', label: '慢病人群', count: 25, total: 128, color: '#e0951c', note: '血压 / 血糖定期随访' }
  ]
}

const TREND = {
  health: { metric: 'health', label: '健康指数', unit: '分', color: '#0f9d8a', values: [86, 88, 84, 90, 91, 89, 93] },
  medication: { metric: 'medication', label: '服药依从率', unit: '%', color: '#3b82f6', values: [88, 91, 86, 94, 92, 90, 95] },
  active: { metric: 'active', label: '活跃守护人次', unit: '次', color: '#e0951c', values: [42, 55, 48, 63, 58, 70, 66] }
}

const RISK_DISTRIBUTION = [
  { level: 'high', label: '高危', count: 4, percent: 3, color: '#e0484d' },
  { level: 'medium', label: '中危', count: 16, percent: 13, color: '#e0951c' },
  { level: 'low', label: '低危', count: 38, percent: 30, color: '#3b82f6' },
  { level: 'normal', label: '平稳', count: 70, percent: 54, color: '#17a673' }
]

// ---------------- 预警 ----------------
const ALERTS = [
  {
    id: 'AL-20241217-01',
    level: 'high',
    person: '李建国',
    meta: '82 岁 · 独居 · 3 号院',
    title: '疑似跌倒并长时间静止',
    time: '12:41',
    desc: '姿态传感器检测到突然下坠，随后 4 分钟无位移，语音呼叫无应答。',
    evidence: ['加速度突变 3.2g', '姿态角骤变 78°', '静止 4 分 12 秒', '语音无响应'],
    steps: [
      { name: 'AI 识别', state: 'done' },
      { name: '分级判定', state: 'done' },
      { name: '家属通知', state: 'doing' },
      { name: '网格员上门', state: 'todo' }
    ],
    actions: [
      { key: 'call', text: '一键呼叫', style: 'primary' },
      { key: 'dispatch', text: '派单上门', style: 'ghost' },
      { key: 'resolve', text: '标记已处置', style: 'ghost' }
    ],
    status: '待处置'
  },
  {
    id: 'AL-20241217-02',
    level: 'medium',
    person: '王秀兰',
    meta: '76 岁 · 高血压 · 7 号院',
    title: '血压连续 3 次高于阈值',
    time: '15:08',
    desc: '今日 08:10、12:30、15:05 三次收缩压均超过 160mmHg，建议随访。',
    evidence: ['收缩压 162 / 158 / 165', '舒张压偏高', '近 3 日用药不规律'],
    steps: [
      { name: 'AI 识别', state: 'done' },
      { name: '分级判定', state: 'done' },
      { name: '家属通知', state: 'done' },
      { name: '网格员上门', state: 'doing' }
    ],
    actions: [
      { key: 'call', text: '一键呼叫', style: 'primary' },
      { key: 'dispatch', text: '派单上门', style: 'ghost' },
      { key: 'resolve', text: '标记已处置', style: 'ghost' }
    ],
    status: '跟进中'
  },
  {
    id: 'AL-20241217-03',
    level: 'low',
    person: '小雨',
    meta: '9 岁 · 留守儿童 · 5 号院',
    title: '连续两天情绪低落',
    time: '18:26',
    desc: '语音情绪识别为“低落”，互动时长明显下降，建议安排关怀老师连线。',
    evidence: ['情绪标签：低落', '互动时长 -42%', '未参加课后活动'],
    steps: [
      { name: 'AI 识别', state: 'done' },
      { name: '分级判定', state: 'done' },
      { name: '家属通知', state: 'doing' },
      { name: '网格员上门', state: 'todo' }
    ],
    actions: [
      { key: 'call', text: '安排连线', style: 'primary' },
      { key: 'dispatch', text: '派单关怀', style: 'ghost' },
      { key: 'resolve', text: '标记已处置', style: 'ghost' }
    ],
    status: '待处置'
  }
]

const ALERT_RULES = [
  { level: 'high', label: '高危', desc: '跌倒、呼吸异常、SOS 触发', channel: '电话 + 短信 + 家属端 + 村委大屏', color: '#e0484d' },
  { level: 'medium', label: '中危', desc: '体征持续超标、用药连续漏服', channel: '短信 + 家属端 + 网格员派单', color: '#e0951c' },
  { level: 'low', label: '低危', desc: '情绪波动、活动量下降', channel: '家属端提醒 + 每周汇总', color: '#3b82f6' }
]

// ---------------- 服药 ----------------
const MEDICATION = {
  date: '2024-12-17',
  adherence: { rate: 92, taken: 46, total: 50 },
  duplicateWarning: { planId: 'M-1200', drug: '二甲双胍片', gap: '距上次服药仅 2 小时 40 分' },
  plans: [
    { id: 'M-0800', time: '08:00', drug: '缬沙坦胶囊', dose: '80mg', person: '王秀兰', desc: '每日 1 次 · 晨服', status: 'taken', takenAt: '08:03' },
    { id: 'M-1200', time: '12:00', drug: '二甲双胍片', dose: '0.5g', person: '李建国', desc: '每日 2 次 · 随餐', status: 'overdue', overdue: '超时 12 分钟' },
    { id: 'M-1900', time: '19:00', drug: '阿司匹林肠溶片', dose: '100mg', person: '王秀兰', desc: '每日 1 次 · 睡前', status: 'pending' },
    { id: 'M-2100', time: '21:00', drug: '碳酸钙 D3 片', dose: '1 片', person: '张桂英', desc: '每日 1 次 · 睡前', status: 'pending' }
  ],
  drugs: [
    { name: '缬沙坦胶囊', spec: '80mg × 28 粒', person: '王秀兰', remain: 18, days: 18, state: 'ok' },
    { name: '二甲双胍片', spec: '0.5g × 48 片', person: '李建国', remain: 6, days: 3, state: 'warn' },
    { name: '阿司匹林肠溶片', spec: '100mg × 30 片', person: '王秀兰', remain: 24, days: 24, state: 'ok' }
  ]
}

// ---------------- 儿童关怀 ----------------
const CHILD = {
  id: 'C-01',
  name: '小雨',
  meta: '9 岁 · 三年级 · 奶奶照护',
  guardians: ['奶奶 张桂英', '父亲 李强（外出务工）'],
  mood: 'calm',
  moodText: '今日情绪平稳',
  moodUpdatedAt: '18:20 更新',
  screening: [
    { key: 'emotion', label: '情绪状态', value: 82, note: '近 7 天稳定' },
    { key: 'sleep', label: '睡眠质量', value: 76, note: '入睡偏晚 1 次' },
    { key: 'social', label: '社交互动', value: 68, note: '本周下降 6%' }
  ],
  interactions: [
    { time: '今天 18:20', title: '与奶奶视频通话', desc: '通话 8 分钟，情绪积极', state: 'ok' },
    { time: '今天 16:40', title: 'AI 语音陪伴', desc: '聊了学校运动会，笑声 12 次', state: 'ok' },
    { time: '昨天 20:10', title: '心理老师连线', desc: '老师反馈课堂参与度提升', state: 'ok' },
    { time: '12-15 19:30', title: '情绪波动提醒', desc: '识别到低落情绪，已由奶奶安抚', state: 'warn' }
  ],
  care: [
    { title: '每周一次心理老师连线', desc: '周三 16:00 · 已连续 5 周', done: true },
    { title: '每月一次家访', desc: '本月 12-20 前完成', done: false },
    { title: '生日关怀提醒', desc: '3 月 6 日 · 提前 3 天通知家属', done: true }
  ]
}

// ---------------- 健康档案 ----------------
const RECORDS = [
  {
    id: 'R-001',
    name: '李建国',
    meta: '82 岁 · 男 · 独居',
    tags: ['高危', '独居老人', '慢病'],
    level: 'high',
    phone: '138****6721',
    address: '青山村 3 号院 12 号',
    guardian: '女儿 李敏（同镇）',
    vitals: [
      { label: '血压', value: '152/94', unit: 'mmHg', state: 'warn' },
      { label: '心率', value: '78', unit: 'bpm', state: 'ok' },
      { label: '血氧', value: '96', unit: '%', state: 'ok' },
      { label: '血糖', value: '7.8', unit: 'mmol/L', state: 'warn' }
    ],
    meds: ['缬沙坦胶囊 80mg · 每日 1 次', '二甲双胍片 0.5g · 每日 2 次'],
    history: [
      { date: '12-16', title: '血压偏高随访', desc: '网格员上门，调整服药时间' },
      { date: '12-11', title: '跌倒预警演练', desc: '终端灵敏度校准完成' },
      { date: '11-28', title: '年度体检', desc: '血糖偏高，建议复查' }
    ]
  },
  {
    id: 'R-002',
    name: '王秀兰',
    meta: '76 岁 · 女 · 高血压',
    tags: ['中危', '慢病'],
    level: 'medium',
    phone: '139****3308',
    address: '青山村 7 号院 2 号',
    guardian: '儿子 王强（县城）',
    vitals: [
      { label: '血压', value: '165/98', unit: 'mmHg', state: 'danger' },
      { label: '心率', value: '84', unit: 'bpm', state: 'ok' },
      { label: '血氧', value: '97', unit: '%', state: 'ok' },
      { label: '血糖', value: '6.4', unit: 'mmol/L', state: 'ok' }
    ],
    meds: ['缬沙坦胶囊 80mg · 每日 1 次', '阿司匹林肠溶片 100mg · 每日 1 次'],
    history: [
      { date: '12-17', title: '血压预警', desc: '连续 3 次超标，已派单随访' },
      { date: '12-05', title: '用药计划调整', desc: '改为晨服，减少夜间起床' }
    ]
  },
  {
    id: 'R-003',
    name: '小雨',
    meta: '9 岁 · 女 · 留守儿童',
    tags: ['儿童', '情绪关注'],
    level: 'low',
    phone: '137****9012',
    address: '青山村 5 号院 8 号',
    guardian: '奶奶 张桂英',
    vitals: [
      { label: '体温', value: '36.6', unit: '℃', state: 'ok' },
      { label: '心率', value: '92', unit: 'bpm', state: 'ok' },
      { label: '睡眠', value: '8.2', unit: '小时', state: 'ok' },
      { label: '情绪', value: '平稳', unit: '', state: 'warn' }
    ],
    meds: ['暂无长期用药'],
    history: [
      { date: '12-17', title: '情绪记录', desc: '奶奶记录：今天情绪平稳' },
      { date: '12-15', title: '关怀连线', desc: '心理老师线上陪伴 30 分钟' }
    ]
  }
]

// ---------------- 统计看板 ----------------
function buildAnalytics(range) {
  const factor = range === '30d' ? 4.2 : range === '90d' ? 12 : 1
  return {
    range,
    kpis: [
      { label: '守护覆盖率', value: '96.8', unit: '%', foot: '较上周期 +2.1%' },
      { label: '预警处置率', value: '98.2', unit: '%', foot: '平均响应 2.4 分钟' },
      { label: '服药依从率', value: '92.0', unit: '%', foot: '漏服主要集中在午间' },
      { label: '家属活跃度', value: '87.5', unit: '%', foot: '周活跃家属 112 人' }
    ],
    trend: {
      labels: range === '7d' ? ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] : ['第 1 周', '第 2 周', '第 3 周', '第 4 周'],
      values: range === '7d' ? [62, 68, 64, 74, 78, 84, 80] : [68, 74, 79, 83]
    },
    risk: [
      { label: '高危', count: Math.round(4 * factor), color: '#e0484d' },
      { label: '中危', count: Math.round(16 * factor), color: '#e0951c' },
      { label: '低危', count: Math.round(38 * factor), color: '#3b82f6' },
      { label: '平稳', count: Math.round(70 * factor), color: '#17a673' }
    ],
    moods: [
      { label: '平稳', value: 54, color: '#17a673' },
      { label: '开心', value: 26, color: '#0f9d8a' },
      { label: '低落', value: 12, color: '#e0951c' },
      { label: '焦虑', value: 8, color: '#e0484d' }
    ],
    services: [
      { label: '上门探视', count: 86, percent: 100 },
      { label: '电话随访', count: 132, percent: 76 },
      { label: '线上问诊', count: 48, percent: 42 },
      { label: '心理陪伴', count: 36, percent: 32 }
    ],
    suggestions: [
      { title: '午间用药提醒前移 30 分钟', desc: '近 7 天 12:00 时段漏服占全部漏服的 61%', level: 'medium' },
      { title: '为王秀兰增加血压复测频次', desc: '连续 3 次收缩压超过 160mmHg，建议每日 2 次', level: 'high' },
      { title: '扩充留守儿童心理陪伴时段', desc: '18:00-20:00 为情绪波动高发时段，建议增加连线', level: 'low' }
    ]
  }
}

// ---------------- 权限与审计 ----------------
const PERMISSIONS = {
  roles: [
    { id: 'admin', name: '村委管理员', count: 2, desc: '全部数据 · 成员管理 · 预警派单' },
    { id: 'doctor', name: '签约医生', count: 4, desc: '健康档案 · 随访记录 · 用药调整' },
    { id: 'grid', name: '网格员', count: 9, desc: '辖区对象 · 预警处置 · 上门记录' },
    { id: 'family', name: '家属', count: 86, desc: '仅本人亲属 · 看板与提醒' }
  ],
  matrix: [
    { module: '健康档案', admin: '读写', doctor: '读写', grid: '只读', family: '本人' },
    { module: '预警处置', admin: '读写', doctor: '只读', grid: '读写', family: '只读' },
    { module: '服药计划', admin: '读写', doctor: '读写', grid: '只读', family: '只读' },
    { module: '儿童关怀', admin: '读写', doctor: '只读', grid: '读写', family: '本人' },
    { module: '统计看板', admin: '读写', doctor: '只读', grid: '只读', family: '只读' },
    { module: '权限管理', admin: '读写', doctor: '无', grid: '无', family: '无' }
  ],
  members: [
    { name: '王海', role: '村委管理员', scope: '全村 128 人', phone: '138****2210', state: '在线' },
    { name: '陈医生', role: '签约医生', scope: '慢病 25 人', phone: '139****7745', state: '在线' },
    { name: '刘网格员', role: '网格员', scope: '3 号 / 7 号院', phone: '137****8890', state: '2 小时前' }
  ],
  audit: [
    { time: '今天 19:42', name: '王海', action: '导出健康周报', target: '全村 128 人' },
    { time: '今天 18:05', name: '陈医生', action: '查看健康档案', target: '李建国' },
    { time: '今天 16:31', name: '刘网格员', action: '处置高危预警', target: 'AL-20241217-01' },
    { time: '昨天 21:10', name: '李敏', action: '查看家属看板', target: '李建国' }
  ],
  security: {
    twoFactor: true,
    sessionMinutes: 30,
    watermark: true,
    maskPhone: true
  }
}

// ---------------- 运营动作（本地状态，模拟持久化） ----------------
const MED_SETTINGS = { voice: true, family: true, stock: true }

function formatDateTime(date) {
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// ---------------- 路由分发 ----------------
function route({ method, path, query, data }) {
  const [purePath] = path.split('?')

  // 总览
  if (purePath === '/dashboard/overview') return OVERVIEW
  if (purePath === '/dashboard/trend') return TREND[query.metric] || TREND.health
  if (purePath === '/dashboard/risk-distribution') return RISK_DISTRIBUTION

  // 预警
  if (purePath === '/alerts' && method === 'GET') {
    const list = query.level && query.level !== 'all' ? ALERTS.filter(item => item.level === query.level) : ALERTS
    return { list, rules: ALERT_RULES }
  }
  if (/^\/alerts\/[^/]+\/actions$/.test(purePath) && method === 'POST') {
    return { id: purePath.split('/')[2], action: data.action, status: 'success', message: '指令已下发' }
  }

  // 服药
  if (purePath === '/medications/plans') return MEDICATION
  if (/^\/medications\/[^/]+\/checkin$/.test(purePath) && method === 'POST') {
    return { id: purePath.split('/')[2], status: 'taken', takenAt: '20:41', message: '服药打卡已记录' }
  }
  if (/^\/medications\/[^/]+\/remind$/.test(purePath) && method === 'POST') {
    return { id: purePath.split('/')[2], status: 'reminded', message: '已向家属与本人终端推送提醒' }
  }
  if (/^\/medications\/[^/]+\/duplicate-confirm$/.test(purePath) && method === 'POST') {
    return { id: purePath.split('/')[2], status: 'confirmed', message: '重复服药已报备签约医生' }
  }

  // 儿童关怀
  if (/^\/children\/[^/]+$/.test(purePath)) return CHILD
  if (/^\/children\/[^/]+\/moods$/.test(purePath) && method === 'POST') {
    const text = { happy: '今日心情很好', calm: '今日情绪平稳', sad: '今日有些低落', afraid: '今日有点害怕', angry: '今日有些烦躁' }
    return { mood: data.mood, moodText: text[data.mood] || '已记录', moodUpdatedAt: '刚刚更新' }
  }
  if (/^\/children\/[^/]+\/interactions$/.test(purePath)) return CHILD.interactions

  // 健康档案
  if (purePath === '/records') return { list: RECORDS }
  if (/^\/records\/[^/]+$/.test(purePath)) {
    const id = purePath.split('/')[2]
    return RECORDS.find(item => item.id === id) || RECORDS[0]
  }

  // 统计看板
  if (purePath === '/analytics/summary') return buildAnalytics(query.range || '7d')

  // 权限
  if (purePath === '/permissions/roles') return { roles: PERMISSIONS.roles, members: PERMISSIONS.members }
  if (purePath === '/permissions/matrix') return { matrix: PERMISSIONS.matrix, security: PERMISSIONS.security }
  if (purePath === '/permissions/audit-logs') return { list: PERMISSIONS.audit }

  // 一键求助
  if (purePath === '/sos' && method === 'POST') {
    return { ticket: 'SOS-' + Date.now(), status: 'created', message: '求助已发出，正在同步家属与村委值班室' }
  }

  // ---------------- 运营动作（v1.1） ----------------
  if (purePath === '/reports/health-weekly' && method === 'POST') {
    return { ticket: 'RPT-' + Date.now(), type: 'health_weekly', status: 'queued', message: '健康周报正在生成，稍后推送到家属端' }
  }
  if (purePath === '/followups' && method === 'POST') {
    const source = data.source || 'dashboard'
    return {
      id: 'FU-' + Date.now(),
      title: data.title || '常规随访',
      status: 'pending',
      message: source === 'analytics' ? '已生成随访任务，可在预警页查看' : '已创建随访任务，等待网格员接单'
    }
  }
  if (purePath === '/contacts/call' && method === 'POST') {
    const target = data.target || ''
    return {
      id: 'CALL-' + Date.now(),
      scene: data.scene,
      target,
      status: 'calling',
      message: data.scene === 'doctor' ? `正在呼叫签约医生 ${target}` : `正在呼叫 ${target}`
    }
  }
  if (purePath === '/medications/settings' && method === 'GET') {
    return { voice: MED_SETTINGS.voice, family: MED_SETTINGS.family, stock: MED_SETTINGS.stock }
  }
  if (purePath === '/medications/settings' && method === 'PUT') {
    ;['voice', 'family', 'stock'].forEach(key => {
      if (typeof data[key] === 'boolean') MED_SETTINGS[key] = data[key]
    })
    return { voice: MED_SETTINGS.voice, family: MED_SETTINGS.family, stock: MED_SETTINGS.stock, message: '设置已保存' }
  }
  if (/^\/records\/[^/]+\/access-requests$/.test(purePath) && method === 'POST') {
    return { id: 'AR-' + Date.now(), recordId: purePath.split('/')[2], status: 'pending', message: '已向家属发送档案查看申请' }
  }
  if (purePath === '/permissions/invites' && method === 'POST') {
    const role = data.role || 'family'
    return {
      code: 'INV-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      role,
      expiresAt: formatDateTime(new Date(Date.now() + 24 * 3600 * 1000)),
      message: '已生成邀请链接，有效期 24 小时'
    }
  }
  if (purePath === '/permissions/security' && method === 'PUT') {
    ;['twoFactor', 'watermark', 'maskPhone'].forEach(key => {
      if (typeof data[key] === 'boolean') PERMISSIONS.security[key] = data[key]
    })
    if (typeof data.sessionMinutes === 'number') PERMISSIONS.security.sessionMinutes = data.sessionMinutes
    return { security: PERMISSIONS.security, message: '安全策略已更新' }
  }
  if (purePath === '/permissions/audit-logs/export' && method === 'POST') {
    return { ticket: 'AUD-' + Date.now(), type: 'audit_logs', status: 'queued', message: '审计日志导出任务已提交' }
  }

  return null
}

const MockService = {
  request(payload) {
    const result = route(payload)
    if (result === null) {
      return Promise.reject(new Error(`Mock 未实现该接口：${payload.method} ${payload.path}`))
    }
    // 写操作稍慢一点，便于观察 loading 态
    return delay(result, payload.method === 'GET' ? 180 : 320)
  }
}

export default MockService
