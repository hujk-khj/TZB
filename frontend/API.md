# 乡邻守护 · 后端接口约定（v1.2）

> 前端工程：`THB/frontend`（uni-app / Vue3）
> 前端接口层：[common/api.js](file:///d:/TZB/THB/frontend/common/api.js)　Mock 实现：[common/mock.js](file:///d:/TZB/THB/frontend/common/mock.js)
> 本文档所有示例均与前端 Mock 返回结构一致，后端按此结构返回即可直接联调。

---

## 一、通用约定

### 1.1 基础信息

| 项目 | 约定 |
| --- | --- |
| BaseURL | `http://{host}:8080/api`（前端 `CONFIG.baseURL` 可配置） |
| 数据格式 | `application/json; charset=utf-8` |
| 鉴权 | 请求头 `Authorization: Bearer {token}`，登录/刷新接口除外 |
| 字段命名 | 统一小驼峰 `camelCase` |
| 时间格式 | 日期 `YYYY-MM-DD`，时间 `YYYY-MM-DD HH:mm` |
| 分页 | 可选 `page`、`pageSize`（pageSize 1-100），目前支持 `/alerts`、`/records`、`/permissions/audit-logs`；传了分页参数时返回 `{ list, total, page, pageSize }`，不传则返回全量 `{ list, total }` |

### 1.2 统一响应结构

所有接口统一返回以下信封（前端 `api.js` 会自动拆出 `data`）：

```jsonc
{
  "code": 0,            // 0 或 200 表示成功，其它为业务错误
  "message": "ok",      // 错误时返回可直接展示给用户的中文提示
  "data": {}            // 业务数据，见各接口
}
```

HTTP 状态码约定：`200` 成功、`400` 参数错误（含请求体不是合法 JSON）、`401` 未登录/过期、`404` 资源不存在、`413` 请求体过大、`500` 服务异常。错误响应同样使用 `{ code, message, data: null }` 信封，`message` 为可直接展示的中文提示。

### 1.3 枚举值

| 枚举 | 取值 |
| --- | --- |
| 风险等级 `level` | `high` 高危 / `medium` 中危 / `low` 低危 / `normal` 平稳 |
| 预警处置动作 `action` | `call` 一键呼叫 / `dispatch` 派单上门 / `resolve` 标记已处置 |
| 服药状态 `status` | `pending` 待服 / `taken` 已服 / `overdue` 超时未服 |
| 情绪 `mood` | `happy` 开心 / `calm` 平稳 / `sad` 低落 / `afraid` 害怕 / `angry` 烦躁 |
| 处置流程节点 `state` | `done` 已完成 / `doing` 进行中 / `todo` 待处理 |
| 体征状态 `state` | `ok` 正常 / `warn` 偏高 / `danger` 危险 |
| 统计区间 `range` | `7d` / `30d` / `90d` |

> 颜色字段（`color`）前端已内置，后端可不返回；如返回请用 `#RRGGBB`。

---

## 二、接口总览

| 模块 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 总览 | GET | `/dashboard/overview` | 核心指标 + 分人群数据 |
| 总览 | GET | `/dashboard/trend` | 健康趋势（按指标返回数值序列） |
| 总览 | GET | `/dashboard/risk-distribution` | 风险等级分布 |
| 预警 | GET | `/alerts` | 预警列表 + 分级规则 |
| 预警 | POST | `/alerts/{id}/actions` | 预警处置（呼叫 / 派单 / 已处置） |
| 服药 | GET | `/medications/plans` | 今日服药计划 + 库存 + 依从率 |
| 服药 | POST | `/medications/{id}/checkin` | 服药打卡 |
| 服药 | POST | `/medications/{id}/remind` | 补发提醒 |
| 服药 | POST | `/medications/{id}/duplicate-confirm` | 重复服药确认报备 |
| 关怀 | GET | `/children/{id}` | 儿童关怀档案 |
| 关怀 | POST | `/children/{id}/moods` | 记录儿童情绪 |
| 关怀 | GET | `/children/{id}/interactions` | 互动记录 |
| 档案 | GET | `/records` | 健康档案列表（支持关键词/等级筛选） |
| 档案 | GET | `/records/{id}` | 档案详情 |
| 看板 | GET | `/analytics/summary` | 统计汇总 |
| 权限 | GET | `/permissions/roles` | 角色与成员 |
| 权限 | GET | `/permissions/matrix` | 权限矩阵与安全策略 |
| 权限 | GET | `/permissions/audit-logs` | 审计日志 |
| 求助 | POST | `/sos` | 一键求助 |
| 运营 | POST | `/reports/health-weekly` | 导出健康周报（生成导出任务） |
| 运营 | POST | `/followups` | 发起随访 / 看板建议转任务 |
| 运营 | POST | `/contacts/call` | 呼叫签约医生 / 家属（留痕） |
| 服药 | GET/PUT | `/medications/settings` | 读取 / 保存提醒设置 |
| 档案 | POST | `/records/{id}/access-requests` | 申请查看完整档案 |
| 权限 | POST | `/permissions/invites` | 邀请成员（24 小时有效） |
| 权限 | PUT | `/permissions/security` | 更新安全策略 |
| 权限 | POST | `/permissions/audit-logs/export` | 导出审计日志 |

---

## 三、接口详细定义

### 3.1 总览概览

`GET /dashboard/overview`

响应 `data`：

```jsonc
{
  "updatedAt": "20:15",
  "village": "青山村",
  "stats": [
    {
      "key": "people",              // people | devices | alerts | response
      "label": "在册守护对象",
      "value": 128,                 // 数字或字符串
      "unit": "人",
      "foot": "独居老人 62 · 留守儿童 41 · 慢病 25"
    },
    { "key": "devices", "label": "在线终端", "value": 116, "unit": "台", "foot": "在线率 90.6% · 3 台待巡检" },
    { "key": "alerts", "label": "今日预警", "value": 7, "unit": "条", "foot": "高危 1 · 中危 2 · 低危 4" },
    { "key": "response", "label": "平均响应时长", "value": "2.4", "unit": "分钟", "foot": "较上周下降 18% · 目标 ≤3 分钟" }
  ],
  "crowd": [
    { "key": "elder", "label": "独居 / 空巢老人", "count": 62, "total": 128, "note": "重点监测跌倒与用药" },
    { "key": "child", "label": "留守儿童", "count": 41, "total": 128, "note": "关注情绪与就学状态" },
    { "key": "chronic", "label": "慢病人群", "count": 25, "total": 128, "note": "血压 / 血糖定期随访" }
  ]
}
```

### 3.2 健康趋势

`GET /dashboard/trend?metric=health&days=7`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| metric | string | 是 | `health` 健康指数 / `medication` 服药依从率 / `active` 活跃守护人次 |
| days | number | 否 | 默认 7，与返回 `values` 长度一致 |

响应 `data`：

```jsonc
{
  "metric": "health",
  "label": "健康指数",
  "unit": "分",
  "values": [86, 88, 84, 90, 91, 89, 93]   // 与 days 对应，按时间正序
}
```

### 3.3 风险等级分布

`GET /dashboard/risk-distribution`

响应 `data`（数组）：

```jsonc
[
  { "level": "high",   "label": "高危", "count": 4,  "percent": 3  },
  { "level": "medium", "label": "中危", "count": 16, "percent": 13 },
  { "level": "low",    "label": "低危", "count": 38, "percent": 30 },
  { "level": "normal", "label": "平稳", "count": 70, "percent": 54 }
]
```

> `percent` 为整数百分比，四项之和约等于 100。

### 3.4 预警列表

`GET /alerts?level=high`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| level | string | 否 | `all` / `high` / `medium` / `low`，不传等同 `all` |

响应 `data`：

```jsonc
{
  "list": [
    {
      "id": "AL-20241217-01",
      "level": "high",
      "person": "李建国",
      "meta": "82 岁 · 独居 · 3 号院",
      "title": "疑似跌倒并长时间静止",
      "time": "12:41",                         // 展示用时间，可只返回 HH:mm
      "desc": "姿态传感器检测到突然下坠，随后 4 分钟无位移，语音呼叫无应答。",
      "evidence": ["加速度突变 3.2g", "姿态角骤变 78°", "静止 4 分 12 秒", "语音无响应"],
      "steps": [                               // 处置流程，顺序即展示顺序
        { "name": "AI 识别", "state": "done" },
        { "name": "分级判定", "state": "done" },
        { "name": "家属通知", "state": "doing" },
        { "name": "网格员上门", "state": "todo" }
      ],
      "status": "待处置"
    }
  ],
  "rules": [
    {
      "level": "high",
      "label": "高危",
      "desc": "跌倒、呼吸异常、SOS 触发",
      "channel": "电话 + 短信 + 家属端 + 村委大屏"
    }
  ]
}
```

### 3.5 预警处置

`POST /alerts/{id}/actions`

请求体：

```jsonc
{
  "action": "dispatch",          // call | dispatch | resolve
  "remark": "已联系家属"          // 可选，处置备注
}
```

响应 `data`：

```jsonc
{ "id": "AL-20241217-01", "action": "dispatch", "status": "success", "message": "指令已下发" }
```

### 3.6 今日服药计划

`GET /medications/plans?date=2024-12-17`

响应 `data`：

```jsonc
{
  "date": "2024-12-17",
  "adherence": { "rate": 92, "taken": 46, "total": 50 },
  "duplicateWarning": {                       // 无风险时返回 null
    "planId": "M-1200",                       // 对应服药计划 id，v1.2 新增，供“确认本次服用”直接传参
    "drug": "二甲双胍片",
    "gap": "距上次服药仅 2 小时 40 分"
  },
  "plans": [
    {
      "id": "M-0800",
      "time": "08:00",
      "drug": "缬沙坦胶囊",
      "dose": "80mg",
      "person": "王秀兰",
      "desc": "每日 1 次 · 晨服",
      "status": "taken",
      "takenAt": "08:03",                     // status=taken 时返回
      "overdue": "超时 12 分钟"                // status=overdue 时返回
    }
  ],
  "drugs": [
    {
      "name": "缬沙坦胶囊",
      "spec": "80mg × 28 粒",
      "person": "王秀兰",
      "remain": 18,                           // 剩余数量
      "days": 18,                             // 预计可用天数
      "state": "ok"                           // ok | warn（不足 7 天）
    }
  ]
}
```

### 3.7 服药打卡 / 补提醒 / 重复服药确认

`POST /medications/{id}/checkin`（无请求体）

```jsonc
{ "id": "M-0800", "status": "taken", "takenAt": "20:41", "message": "服药打卡已记录" }
```

`POST /medications/{id}/remind`（无请求体）

```jsonc
{ "id": "M-0800", "status": "reminded", "message": "已向家属与本人终端推送提醒" }
```

`POST /medications/{id}/duplicate-confirm`

```jsonc
{ "reason": "家属确认按医嘱服用" }
```

```jsonc
{ "id": "M-1200", "status": "confirmed", "message": "重复服药已报备签约医生" }
```

### 3.8 儿童关怀档案

`GET /children/{id}`

响应 `data`：

```jsonc
{
  "id": "C-01",
  "name": "小雨",
  "meta": "9 岁 · 三年级 · 奶奶照护",
  "guardians": ["奶奶 张桂英", "父亲 李强（外出务工）"],
  "mood": "calm",
  "moodText": "今日情绪平稳",
  "moodUpdatedAt": "18:20 更新",
  "screening": [
    { "key": "emotion", "label": "情绪状态", "value": 82, "note": "近 7 天稳定" },
    { "key": "sleep",   "label": "睡眠质量", "value": 76, "note": "入睡偏晚 1 次" },
    { "key": "social",  "label": "社交互动", "value": 68, "note": "本周下降 6%" }
  ],
  "interactions": [
    { "time": "今天 18:20", "title": "与奶奶视频通话", "desc": "通话 8 分钟，情绪积极", "state": "ok" }
  ],
  "care": [
    { "title": "每周一次心理老师连线", "desc": "周三 16:00 · 已连续 5 周", "done": true }
  ]
}
```

### 3.9 记录儿童情绪

`POST /children/{id}/moods`

```jsonc
{ "mood": "happy" }
```

```jsonc
{ "mood": "happy", "moodText": "今日心情很好", "moodUpdatedAt": "刚刚更新" }
```

### 3.10 互动记录

`GET /children/{id}/interactions`

```jsonc
[
  { "time": "今天 18:20", "title": "与奶奶视频通话", "desc": "通话 8 分钟，情绪积极", "state": "ok" }
]
```

> `state`：`ok` 正常 / `warn` 需关注，用于时间线圆点颜色。

### 3.11 健康档案列表

`GET /records?keyword=李&level=high`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| keyword | string | 否 | 姓名 / 住址 / 标签模糊搜索 |
| level | string | 否 | `high` / `medium` / `low` |

响应 `data`：

```jsonc
{
  "list": [
    {
      "id": "R-001",
      "name": "李建国",
      "meta": "82 岁 · 男 · 独居",
      "tags": ["高危", "独居老人", "慢病"],
      "level": "high",
      "phone": "138****6721",
      "address": "青山村 3 号院 12 号",
      "guardian": "女儿 李敏（同镇）",
      "vitals": [
        { "label": "血压", "value": "152/94", "unit": "mmHg", "state": "warn" },
        { "label": "心率", "value": "78", "unit": "bpm", "state": "ok" },
        { "label": "血氧", "value": "96", "unit": "%", "state": "ok" },
        { "label": "血糖", "value": "7.8", "unit": "mmol/L", "state": "warn" }
      ],
      "meds": ["缬沙坦胶囊 80mg · 每日 1 次", "二甲双胍片 0.5g · 每日 2 次"],
      "history": [
        { "date": "12-16", "title": "血压偏高随访", "desc": "网格员上门，调整服药时间" }
      ]
    }
  ],
  "total": 3
}
```

### 3.12 档案详情

`GET /records/{id}`：返回上例单个对象。

### 3.13 统计看板

`GET /analytics/summary?range=7d`

响应 `data`：

```jsonc
{
  "range": "7d",
  "kpis": [
    { "label": "守护覆盖率", "value": "96.8", "unit": "%", "foot": "较上周期 +2.1%" },
    { "label": "预警处置率", "value": "98.2", "unit": "%", "foot": "平均响应 2.4 分钟" },
    { "label": "服药依从率", "value": "92.0", "unit": "%", "foot": "漏服主要集中在午间" },
    { "label": "家属活跃度", "value": "87.5", "unit": "%", "foot": "周活跃家属 112 人" }
  ],
  "trend": {
    "labels": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    "values": [62, 68, 64, 74, 78, 84, 80]
  },
  "risk": [
    { "label": "高危", "count": 4 },           // 前端按 count 计算占比
    { "label": "中危", "count": 16 },
    { "label": "低危", "count": 38 },
    { "label": "平稳", "count": 70 }
  ],
  "moods": [
    { "label": "平稳", "value": 54 },
    { "label": "开心", "value": 26 },
    { "label": "低落", "value": 12 },
    { "label": "焦虑", "value": 8 }
  ],
  "services": [
    { "label": "上门探视", "count": 86, "percent": 100 },
    { "label": "电话随访", "count": 132, "percent": 76 }
  ],
  "suggestions": [
    {
      "title": "午间用药提醒前移 30 分钟",
      "desc": "近 7 天 12:00 时段漏服占全部漏服的 61%",
      "level": "medium"
    }
  ]
}
```

> `risk` 必须包含 4 个等级；`percent` 可由后端算好或前端按 `count` 计算。

### 3.14 角色与成员

`GET /permissions/roles`

```jsonc
{
  "roles": [
    { "id": "admin", "name": "村委管理员", "count": 2, "desc": "全部数据 · 成员管理 · 预警派单" }
  ],
  "members": [
    {
      "name": "王海",
      "role": "村委管理员",
      "scope": "全村 128 人",
      "phone": "138****2210",
      "state": "在线"
    }
  ]
}
```

### 3.15 权限矩阵与安全策略

`GET /permissions/matrix`

```jsonc
{
  "matrix": [
    { "module": "健康档案", "admin": "读写", "doctor": "读写", "grid": "只读", "family": "本人" }
  ],
  "security": {
    "twoFactor": true,
    "sessionMinutes": 30,
    "watermark": true,
    "maskPhone": true
  }
}
```

> 权限值固定四种：`读写` / `只读` / `本人` / `无`；`matrix` 列名固定 `admin`、`doctor`、`grid`、`family`。

### 3.16 审计日志

`GET /permissions/audit-logs`

```jsonc
{
  "list": [
    { "time": "今天 19:42", "name": "王海", "action": "导出健康周报", "target": "全村 128 人" }
  ]
}
```

### 3.17 一键求助

`POST /sos`

```jsonc
{
  "contactId": "family",       // family 家属 / village 村委值班室 / grid 网格员
  "scene": "manual",          // manual 手动触发 / fallback 自动识别兜底
  "source": "app"
}
```

```jsonc
{
  "ticket": "SOS-1765930000000",
  "status": "created",
  "message": "求助已发出，正在同步家属与村委值班室"
}
```

---

## 四、TypeScript 类型定义

可直接落库到后端 DTO 或前端 `.d.ts`：

```ts
/** 统一响应信封 */
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export type RiskLevel = 'high' | 'medium' | 'low' | 'normal'
export type AlertLevel = 'high' | 'medium' | 'low'
export type MedicationStatus = 'pending' | 'taken' | 'overdue'
export type Mood = 'happy' | 'calm' | 'sad' | 'afraid' | 'angry'
export type StepState = 'done' | 'doing' | 'todo'
export type VitalState = 'ok' | 'warn' | 'danger'

/* ---------- 总览 ---------- */
export interface StatItem {
  key: 'people' | 'devices' | 'alerts' | 'response'
  label: string
  value: number | string
  unit: string
  foot: string
}

export interface CrowdGroup {
  key: 'elder' | 'child' | 'chronic'
  label: string
  count: number
  total: number
  note: string
}

export interface DashboardOverview {
  updatedAt: string
  village: string
  stats: StatItem[]
  crowd: CrowdGroup[]
}

export type TrendMetric = 'health' | 'medication' | 'active'

export interface TrendSeries {
  metric: TrendMetric
  label: string
  unit: string
  values: number[]
}

export interface RiskDistribution {
  level: RiskLevel
  label: string
  count: number
  percent: number
}

/* ---------- 预警 ---------- */
export interface AlertStep {
  name: string
  state: StepState
}

export interface AlertItem {
  id: string
  level: AlertLevel
  person: string
  meta: string
  title: string
  time: string
  desc: string
  evidence: string[]
  steps: AlertStep[]
  status: string
}

export interface AlertRule {
  level: AlertLevel
  label: string
  desc: string
  channel: string
}

export interface AlertListResult {
  list: AlertItem[]
  rules: AlertRule[]
}

export type AlertAction = 'call' | 'dispatch' | 'resolve'

/* ---------- 服药 ---------- */
export interface Adherence {
  rate: number
  taken: number
  total: number
}

export interface DuplicateWarning {
  planId?: string
  drug: string
  gap: string
}

export interface MedicationPlan {
  id: string
  time: string
  drug: string
  dose: string
  person: string
  desc: string
  status: MedicationStatus
  takenAt?: string
  overdue?: string
}

export interface DrugStock {
  name: string
  spec: string
  person: string
  remain: number
  days: number
  state: 'ok' | 'warn'
}

export interface MedicationResult {
  date: string
  adherence: Adherence
  duplicateWarning: DuplicateWarning | null
  plans: MedicationPlan[]
  drugs: DrugStock[]
}

/* ---------- 儿童关怀 ---------- */
export interface ScreeningItem {
  key: string
  label: string
  value: number
  note: string
}

export interface Interaction {
  time: string
  title: string
  desc: string
  state: 'ok' | 'warn'
}

export interface CarePlan {
  title: string
  desc: string
  done: boolean
}

export interface ChildProfile {
  id: string
  name: string
  meta: string
  guardians: string[]
  mood: Mood
  moodText: string
  moodUpdatedAt: string
  screening: ScreeningItem[]
  interactions: Interaction[]
  care: CarePlan[]
}

/* ---------- 健康档案 ---------- */
export interface VitalItem {
  label: string
  value: string
  unit: string
  state: VitalState
}

export interface RecordHistory {
  date: string
  title: string
  desc: string
}

export interface HealthRecord {
  id: string
  name: string
  meta: string
  tags: string[]
  level: AlertLevel
  phone: string
  address: string
  guardian: string
  vitals: VitalItem[]
  meds: string[]
  history: RecordHistory[]
}

/* ---------- 统计看板 ---------- */
export interface KpiItem {
  label: string
  value: string
  unit: string
  foot: string
}

export interface AnalyticsSummary {
  range: '7d' | '30d' | '90d'
  kpis: KpiItem[]
  trend: { labels: string[]; values: number[] }
  risk: Array<{ label: string; count: number }>
  moods: Array<{ label: string; value: number }>
  services: Array<{ label: string; count: number; percent: number }>
  suggestions: Array<{ title: string; desc: string; level: AlertLevel }>
}

/* ---------- 权限 ---------- */
export interface RoleInfo {
  id: string
  name: string
  count: number
  desc: string
}

export interface MemberInfo {
  name: string
  role: string
  scope: string
  phone: string
  state: string
}

export type PermissionValue = '读写' | '只读' | '本人' | '无'

export interface PermissionRow {
  module: string
  admin: PermissionValue
  doctor: PermissionValue
  grid: PermissionValue
  family: PermissionValue
}

export interface SecurityPolicy {
  twoFactor: boolean
  sessionMinutes: number
  watermark: boolean
  maskPhone: boolean
}

export interface AuditLog {
  time: string
  name: string
  action: string
  target: string
}

/* ---------- 求助 ---------- */
export interface SosPayload {
  contactId: 'family' | 'village' | 'grid'
  scene: 'manual' | 'fallback'
  source: string
}
```

---

## 五、联调说明

1. 前端默认 `CONFIG.useMock = true`，无需后端即可走通全部页面；联调时在 [common/api.js](file:///d:/TZB/THB/frontend/common/api.js) 改为 `false` 并配置 `baseURL`。
2. Mock 数据中的中文文案、状态值均为真实展示口径，后端可直接参照；`color`、`actions` 等纯展示字段不需要返回。
3. 预警、服药等写操作建议返回 `message`，前端会直接以 Toast 展示。
4. 所有列表接口请保证 `list` 字段存在（允许空数组），避免前端空态判断异常。
5. 若后端使用 `{ code, message, data }` 以外的结构（如直接返回对象），前端也能兼容，但推荐统一信封。

---

## 六、v1.1 补充接口（原前端占位按钮）

> 以下接口把前端原先仅本地 Toast 的按钮落到了后端与数据库，请求/响应风格与上文一致。

### 6.1 导出健康周报

`POST /reports/health-weekly`（无请求体）

```jsonc
{ "ticket": "RPT-1765930000000", "type": "health_weekly", "status": "queued", "message": "健康周报正在生成，稍后推送到家属端" }
```

### 6.2 发起随访 / 看板建议转任务

`POST /followups`

```jsonc
{ "title": "入户随访", "desc": "", "level": "", "source": "dashboard" }   // title/desc/level 可省略
```

```jsonc
{ "id": "FU-1765930000000", "title": "入户随访", "status": "pending", "message": "已创建随访任务，等待网格员接单" }
```

> `source=analytics`（看板“转任务”）时 `message` 返回「已生成随访任务，可在预警页查看」。

### 6.3 呼叫签约医生 / 家属

`POST /contacts/call`

```jsonc
{ "scene": "doctor", "target": "陈医生", "refId": "R-001" }   // scene: doctor | guardian，refId 可选
```

```jsonc
{ "id": "CALL-1765930000000", "scene": "doctor", "target": "陈医生", "status": "calling", "message": "正在呼叫签约医生 陈医生" }
```

### 6.4 服药提醒设置

`GET /medications/settings`

```jsonc
{ "voice": true, "family": true, "stock": true }
```

`PUT /medications/settings`（部分字段更新）

```jsonc
{ "voice": false }
```

```jsonc
{ "voice": false, "family": true, "stock": true, "message": "设置已保存" }
```

### 6.5 申请查看完整档案

`POST /records/{id}/access-requests`（无请求体）

```jsonc
{ "id": "AR-1765930000000", "recordId": "R-001", "status": "pending", "message": "已向家属发送档案查看申请" }
```

### 6.6 邀请成员

`POST /permissions/invites`

```jsonc
{ "role": "family" }   // role: admin | doctor | grid | family，可省略默认 family
```

```jsonc
{ "code": "INV-AB12CD", "role": "family", "expiresAt": "2024-12-18 20:00", "message": "已生成邀请链接，有效期 24 小时" }
```

### 6.7 更新安全策略

`PUT /permissions/security`（部分字段更新）

```jsonc
{ "watermark": false, "sessionMinutes": 30 }   // sessionMinutes 为 5-480 的整数
```

```jsonc
{ "security": { "twoFactor": true, "sessionMinutes": 30, "watermark": false, "maskPhone": true }, "message": "安全策略已更新" }
```

### 6.8 导出审计日志

`POST /permissions/audit-logs/export`（无请求体）

```jsonc
{ "ticket": "AUD-1765930000000", "type": "audit_logs", "status": "queued", "message": "审计日志导出任务已提交" }
```

---

## 七、v1.2 接口治理约定

在不改变已有成功返回结构的前提下，后端统一加强了入参校验与可观测性（前端已按原结构调用，无需改动）：

### 7.1 分页

`GET /alerts`、`GET /records`、`GET /permissions/audit-logs` 支持可选分页：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码，从 1 开始，默认 1 |
| pageSize | number | 每页条数，1-100，默认 20 |

- 传了任一参数即启用分页，响应 `data` 变为 `{ list, total, page, pageSize }`（`/alerts` 仍同时返回 `rules`）。
- 都不传时行为同 v1.1：返回全量列表 + `total`，不含 `page` / `pageSize`。
- 越界、非整数（如 `pageSize=0`、`page=abc`）返回 400。

### 7.2 入参校验（统一 400 + 中文 message）

| 接口 / 参数 | 规则 |
| --- | --- |
| `/dashboard/trend?metric=` | `health` / `medication` / `active`，缺省 `health` |
| `/dashboard/trend?days=` | 1-90 的整数，缺省 7（values 不足 days 时返回现有全部点位） |
| `/alerts?level=` | `all` / `high` / `medium` / `low`，缺省 `all` |
| `/records?level=` | `high` / `medium` / `low` |
| `/records?keyword=` | 字符串，长度不超过 50 字 |
| `/medications/plans?date=` | 有效日期 `YYYY-MM-DD` |
| `/analytics/summary?range=` | `7d` / `30d` / `90d` |
| 请求体 | 必须是 JSON 对象；非法 JSON 返回 400「请求体不是合法的 JSON」；超过 1MB 返回 413 |
| 字符串字段 | 校验类型与长度（`remark` / `reason` / `desc` ≤ 255，`title` ≤ 128，`target` ≤ 64，`source` ≤ 32）；类型不符返回 400 |
| `PUT /medications/settings` | 字段必须为布尔值；至少提供 `voice` / `family` / `stock` 之一 |
| `PUT /permissions/security` | `twoFactor` / `watermark` / `maskPhone` 必须为布尔值，`sessionMinutes` 为 5-480 的整数；至少提供一个字段 |
| `POST /followups` | `level` 缺省或 `high` / `medium` / `low` |
| `POST /contacts/call` | `scene` 为 `doctor` / `guardian`；`target` 必填 |
| `POST /permissions/invites` | `role` 缺省 `family`，可为 `admin` / `doctor` / `grid` / `family` |

### 7.3 可观测与运维

- 每个请求输出访问日志：`[api] METHOD URL STATUS 耗时ms`。
- 错误中间件统一信封：400 参数错误 / 404 接口不存在 / 413 请求体过大 / 500 服务异常。
- 支持 SIGTERM / SIGINT 优雅退出（关闭 HTTP 服务并释放连接池），`docker compose stop` 不再硬杀。
- 回归测试：`cd backend && npm test`（零依赖，76 条断言，见 `backend/test/smoke.mjs`）。
