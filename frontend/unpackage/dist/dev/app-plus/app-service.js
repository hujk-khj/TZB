if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const clone = (data) => JSON.parse(JSON.stringify(data));
  const delay = (data, ms = 220) => new Promise((resolve) => {
    setTimeout(() => resolve(clone(data)), ms);
  });
  const OVERVIEW = {
    updatedAt: "20:15",
    village: "青山村",
    stats: [
      { key: "people", label: "在册守护对象", value: 128, unit: "人", color: "#0f9d8a", foot: "独居老人 62 · 留守儿童 41 · 慢病 25" },
      { key: "devices", label: "在线终端", value: 116, unit: "台", color: "#3b82f6", foot: "在线率 90.6% · 3 台待巡检" },
      { key: "alerts", label: "今日预警", value: 7, unit: "条", color: "#e0484d", foot: "高危 1 · 中危 2 · 低危 4" },
      { key: "response", label: "平均响应时长", value: "2.4", unit: "分钟", color: "#e0951c", foot: "较上周下降 18% · 目标 ≤3 分钟" }
    ],
    crowd: [
      { key: "elder", label: "独居 / 空巢老人", count: 62, total: 128, color: "#0f9d8a", note: "重点监测跌倒与用药" },
      { key: "child", label: "留守儿童", count: 41, total: 128, color: "#3b82f6", note: "关注情绪与就学状态" },
      { key: "chronic", label: "慢病人群", count: 25, total: 128, color: "#e0951c", note: "血压 / 血糖定期随访" }
    ]
  };
  const TREND = {
    health: { metric: "health", label: "健康指数", unit: "分", color: "#0f9d8a", values: [86, 88, 84, 90, 91, 89, 93] },
    medication: { metric: "medication", label: "服药依从率", unit: "%", color: "#3b82f6", values: [88, 91, 86, 94, 92, 90, 95] },
    active: { metric: "active", label: "活跃守护人次", unit: "次", color: "#e0951c", values: [42, 55, 48, 63, 58, 70, 66] }
  };
  const RISK_DISTRIBUTION = [
    { level: "high", label: "高危", count: 4, percent: 3, color: "#e0484d" },
    { level: "medium", label: "中危", count: 16, percent: 13, color: "#e0951c" },
    { level: "low", label: "低危", count: 38, percent: 30, color: "#3b82f6" },
    { level: "normal", label: "平稳", count: 70, percent: 54, color: "#17a673" }
  ];
  const ALERTS = [
    {
      id: "AL-20241217-01",
      level: "high",
      person: "李建国",
      meta: "82 岁 · 独居 · 3 号院",
      title: "疑似跌倒并长时间静止",
      time: "12:41",
      desc: "姿态传感器检测到突然下坠，随后 4 分钟无位移，语音呼叫无应答。",
      evidence: ["加速度突变 3.2g", "姿态角骤变 78°", "静止 4 分 12 秒", "语音无响应"],
      steps: [
        { name: "AI 识别", state: "done" },
        { name: "分级判定", state: "done" },
        { name: "家属通知", state: "doing" },
        { name: "网格员上门", state: "todo" }
      ],
      actions: [
        { key: "call", text: "一键呼叫", style: "primary" },
        { key: "dispatch", text: "派单上门", style: "ghost" },
        { key: "resolve", text: "标记已处置", style: "ghost" }
      ],
      status: "待处置"
    },
    {
      id: "AL-20241217-02",
      level: "medium",
      person: "王秀兰",
      meta: "76 岁 · 高血压 · 7 号院",
      title: "血压连续 3 次高于阈值",
      time: "15:08",
      desc: "今日 08:10、12:30、15:05 三次收缩压均超过 160mmHg，建议随访。",
      evidence: ["收缩压 162 / 158 / 165", "舒张压偏高", "近 3 日用药不规律"],
      steps: [
        { name: "AI 识别", state: "done" },
        { name: "分级判定", state: "done" },
        { name: "家属通知", state: "done" },
        { name: "网格员上门", state: "doing" }
      ],
      actions: [
        { key: "call", text: "一键呼叫", style: "primary" },
        { key: "dispatch", text: "派单上门", style: "ghost" },
        { key: "resolve", text: "标记已处置", style: "ghost" }
      ],
      status: "跟进中"
    },
    {
      id: "AL-20241217-03",
      level: "low",
      person: "小雨",
      meta: "9 岁 · 留守儿童 · 5 号院",
      title: "连续两天情绪低落",
      time: "18:26",
      desc: "语音情绪识别为“低落”，互动时长明显下降，建议安排关怀老师连线。",
      evidence: ["情绪标签：低落", "互动时长 -42%", "未参加课后活动"],
      steps: [
        { name: "AI 识别", state: "done" },
        { name: "分级判定", state: "done" },
        { name: "家属通知", state: "doing" },
        { name: "网格员上门", state: "todo" }
      ],
      actions: [
        { key: "call", text: "安排连线", style: "primary" },
        { key: "dispatch", text: "派单关怀", style: "ghost" },
        { key: "resolve", text: "标记已处置", style: "ghost" }
      ],
      status: "待处置"
    }
  ];
  const ALERT_RULES = [
    { level: "high", label: "高危", desc: "跌倒、呼吸异常、SOS 触发", channel: "电话 + 短信 + 家属端 + 村委大屏", color: "#e0484d" },
    { level: "medium", label: "中危", desc: "体征持续超标、用药连续漏服", channel: "短信 + 家属端 + 网格员派单", color: "#e0951c" },
    { level: "low", label: "低危", desc: "情绪波动、活动量下降", channel: "家属端提醒 + 每周汇总", color: "#3b82f6" }
  ];
  const MEDICATION = {
    date: "2024-12-17",
    adherence: { rate: 92, taken: 46, total: 50 },
    duplicateWarning: { drug: "二甲双胍片", gap: "距上次服药仅 2 小时 40 分" },
    plans: [
      { id: "M-0800", time: "08:00", drug: "缬沙坦胶囊", dose: "80mg", person: "王秀兰", desc: "每日 1 次 · 晨服", status: "taken", takenAt: "08:03" },
      { id: "M-1200", time: "12:00", drug: "二甲双胍片", dose: "0.5g", person: "李建国", desc: "每日 2 次 · 随餐", status: "overdue", overdue: "超时 12 分钟" },
      { id: "M-1900", time: "19:00", drug: "阿司匹林肠溶片", dose: "100mg", person: "王秀兰", desc: "每日 1 次 · 睡前", status: "pending" },
      { id: "M-2100", time: "21:00", drug: "碳酸钙 D3 片", dose: "1 片", person: "张桂英", desc: "每日 1 次 · 睡前", status: "pending" }
    ],
    drugs: [
      { name: "缬沙坦胶囊", spec: "80mg × 28 粒", person: "王秀兰", remain: 18, days: 18, state: "ok" },
      { name: "二甲双胍片", spec: "0.5g × 48 片", person: "李建国", remain: 6, days: 3, state: "warn" },
      { name: "阿司匹林肠溶片", spec: "100mg × 30 片", person: "王秀兰", remain: 24, days: 24, state: "ok" }
    ]
  };
  const CHILD = {
    id: "C-01",
    name: "小雨",
    meta: "9 岁 · 三年级 · 奶奶照护",
    guardians: ["奶奶 张桂英", "父亲 李强（外出务工）"],
    mood: "calm",
    moodText: "今日情绪平稳",
    moodUpdatedAt: "18:20 更新",
    screening: [
      { key: "emotion", label: "情绪状态", value: 82, note: "近 7 天稳定" },
      { key: "sleep", label: "睡眠质量", value: 76, note: "入睡偏晚 1 次" },
      { key: "social", label: "社交互动", value: 68, note: "本周下降 6%" }
    ],
    interactions: [
      { time: "今天 18:20", title: "与奶奶视频通话", desc: "通话 8 分钟，情绪积极", state: "ok" },
      { time: "今天 16:40", title: "AI 语音陪伴", desc: "聊了学校运动会，笑声 12 次", state: "ok" },
      { time: "昨天 20:10", title: "心理老师连线", desc: "老师反馈课堂参与度提升", state: "ok" },
      { time: "12-15 19:30", title: "情绪波动提醒", desc: "识别到低落情绪，已由奶奶安抚", state: "warn" }
    ],
    care: [
      { title: "每周一次心理老师连线", desc: "周三 16:00 · 已连续 5 周", done: true },
      { title: "每月一次家访", desc: "本月 12-20 前完成", done: false },
      { title: "生日关怀提醒", desc: "3 月 6 日 · 提前 3 天通知家属", done: true }
    ]
  };
  const RECORDS = [
    {
      id: "R-001",
      name: "李建国",
      meta: "82 岁 · 男 · 独居",
      tags: ["高危", "独居老人", "慢病"],
      level: "high",
      phone: "138****6721",
      address: "青山村 3 号院 12 号",
      guardian: "女儿 李敏（同镇）",
      vitals: [
        { label: "血压", value: "152/94", unit: "mmHg", state: "warn" },
        { label: "心率", value: "78", unit: "bpm", state: "ok" },
        { label: "血氧", value: "96", unit: "%", state: "ok" },
        { label: "血糖", value: "7.8", unit: "mmol/L", state: "warn" }
      ],
      meds: ["缬沙坦胶囊 80mg · 每日 1 次", "二甲双胍片 0.5g · 每日 2 次"],
      history: [
        { date: "12-16", title: "血压偏高随访", desc: "网格员上门，调整服药时间" },
        { date: "12-11", title: "跌倒预警演练", desc: "终端灵敏度校准完成" },
        { date: "11-28", title: "年度体检", desc: "血糖偏高，建议复查" }
      ]
    },
    {
      id: "R-002",
      name: "王秀兰",
      meta: "76 岁 · 女 · 高血压",
      tags: ["中危", "慢病"],
      level: "medium",
      phone: "139****3308",
      address: "青山村 7 号院 2 号",
      guardian: "儿子 王强（县城）",
      vitals: [
        { label: "血压", value: "165/98", unit: "mmHg", state: "danger" },
        { label: "心率", value: "84", unit: "bpm", state: "ok" },
        { label: "血氧", value: "97", unit: "%", state: "ok" },
        { label: "血糖", value: "6.4", unit: "mmol/L", state: "ok" }
      ],
      meds: ["缬沙坦胶囊 80mg · 每日 1 次", "阿司匹林肠溶片 100mg · 每日 1 次"],
      history: [
        { date: "12-17", title: "血压预警", desc: "连续 3 次超标，已派单随访" },
        { date: "12-05", title: "用药计划调整", desc: "改为晨服，减少夜间起床" }
      ]
    },
    {
      id: "R-003",
      name: "小雨",
      meta: "9 岁 · 女 · 留守儿童",
      tags: ["儿童", "情绪关注"],
      level: "low",
      phone: "137****9012",
      address: "青山村 5 号院 8 号",
      guardian: "奶奶 张桂英",
      vitals: [
        { label: "体温", value: "36.6", unit: "℃", state: "ok" },
        { label: "心率", value: "92", unit: "bpm", state: "ok" },
        { label: "睡眠", value: "8.2", unit: "小时", state: "ok" },
        { label: "情绪", value: "平稳", unit: "", state: "warn" }
      ],
      meds: ["暂无长期用药"],
      history: [
        { date: "12-17", title: "情绪记录", desc: "奶奶记录：今天情绪平稳" },
        { date: "12-15", title: "关怀连线", desc: "心理老师线上陪伴 30 分钟" }
      ]
    }
  ];
  function buildAnalytics(range) {
    const factor = range === "30d" ? 4.2 : range === "90d" ? 12 : 1;
    return {
      range,
      kpis: [
        { label: "守护覆盖率", value: "96.8", unit: "%", foot: "较上周期 +2.1%" },
        { label: "预警处置率", value: "98.2", unit: "%", foot: "平均响应 2.4 分钟" },
        { label: "服药依从率", value: "92.0", unit: "%", foot: "漏服主要集中在午间" },
        { label: "家属活跃度", value: "87.5", unit: "%", foot: "周活跃家属 112 人" }
      ],
      trend: {
        labels: range === "7d" ? ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] : ["第 1 周", "第 2 周", "第 3 周", "第 4 周"],
        values: range === "7d" ? [62, 68, 64, 74, 78, 84, 80] : [68, 74, 79, 83]
      },
      risk: [
        { label: "高危", count: Math.round(4 * factor), color: "#e0484d" },
        { label: "中危", count: Math.round(16 * factor), color: "#e0951c" },
        { label: "低危", count: Math.round(38 * factor), color: "#3b82f6" },
        { label: "平稳", count: Math.round(70 * factor), color: "#17a673" }
      ],
      moods: [
        { label: "平稳", value: 54, color: "#17a673" },
        { label: "开心", value: 26, color: "#0f9d8a" },
        { label: "低落", value: 12, color: "#e0951c" },
        { label: "焦虑", value: 8, color: "#e0484d" }
      ],
      services: [
        { label: "上门探视", count: 86, percent: 100 },
        { label: "电话随访", count: 132, percent: 76 },
        { label: "线上问诊", count: 48, percent: 42 },
        { label: "心理陪伴", count: 36, percent: 32 }
      ],
      suggestions: [
        { title: "午间用药提醒前移 30 分钟", desc: "近 7 天 12:00 时段漏服占全部漏服的 61%", level: "medium" },
        { title: "为王秀兰增加血压复测频次", desc: "连续 3 次收缩压超过 160mmHg，建议每日 2 次", level: "high" },
        { title: "扩充留守儿童心理陪伴时段", desc: "18:00-20:00 为情绪波动高发时段，建议增加连线", level: "low" }
      ]
    };
  }
  const PERMISSIONS = {
    roles: [
      { id: "admin", name: "村委管理员", count: 2, desc: "全部数据 · 成员管理 · 预警派单" },
      { id: "doctor", name: "签约医生", count: 4, desc: "健康档案 · 随访记录 · 用药调整" },
      { id: "grid", name: "网格员", count: 9, desc: "辖区对象 · 预警处置 · 上门记录" },
      { id: "family", name: "家属", count: 86, desc: "仅本人亲属 · 看板与提醒" }
    ],
    matrix: [
      { module: "健康档案", admin: "读写", doctor: "读写", grid: "只读", family: "本人" },
      { module: "预警处置", admin: "读写", doctor: "只读", grid: "读写", family: "只读" },
      { module: "服药计划", admin: "读写", doctor: "读写", grid: "只读", family: "只读" },
      { module: "儿童关怀", admin: "读写", doctor: "只读", grid: "读写", family: "本人" },
      { module: "统计看板", admin: "读写", doctor: "只读", grid: "只读", family: "只读" },
      { module: "权限管理", admin: "读写", doctor: "无", grid: "无", family: "无" }
    ],
    members: [
      { name: "王海", role: "村委管理员", scope: "全村 128 人", phone: "138****2210", state: "在线" },
      { name: "陈医生", role: "签约医生", scope: "慢病 25 人", phone: "139****7745", state: "在线" },
      { name: "刘网格员", role: "网格员", scope: "3 号 / 7 号院", phone: "137****8890", state: "2 小时前" }
    ],
    audit: [
      { time: "今天 19:42", name: "王海", action: "导出健康周报", target: "全村 128 人" },
      { time: "今天 18:05", name: "陈医生", action: "查看健康档案", target: "李建国" },
      { time: "今天 16:31", name: "刘网格员", action: "处置高危预警", target: "AL-20241217-01" },
      { time: "昨天 21:10", name: "李敏", action: "查看家属看板", target: "李建国" }
    ],
    security: {
      twoFactor: true,
      sessionMinutes: 30,
      watermark: true,
      maskPhone: true
    }
  };
  function route({ method, path, query, data }) {
    const [purePath] = path.split("?");
    if (purePath === "/dashboard/overview")
      return OVERVIEW;
    if (purePath === "/dashboard/trend")
      return TREND[query.metric] || TREND.health;
    if (purePath === "/dashboard/risk-distribution")
      return RISK_DISTRIBUTION;
    if (purePath === "/alerts" && method === "GET") {
      const list = query.level && query.level !== "all" ? ALERTS.filter((item) => item.level === query.level) : ALERTS;
      return { list, rules: ALERT_RULES };
    }
    if (/^\/alerts\/[^/]+\/actions$/.test(purePath) && method === "POST") {
      return { id: purePath.split("/")[2], action: data.action, status: "success", message: "指令已下发" };
    }
    if (purePath === "/medications/plans")
      return MEDICATION;
    if (/^\/medications\/[^/]+\/checkin$/.test(purePath) && method === "POST") {
      return { id: purePath.split("/")[2], status: "taken", takenAt: "20:41", message: "服药打卡已记录" };
    }
    if (/^\/medications\/[^/]+\/remind$/.test(purePath) && method === "POST") {
      return { id: purePath.split("/")[2], status: "reminded", message: "已向家属与本人终端推送提醒" };
    }
    if (/^\/medications\/[^/]+\/duplicate-confirm$/.test(purePath) && method === "POST") {
      return { id: purePath.split("/")[2], status: "confirmed", message: "重复服药已报备签约医生" };
    }
    if (/^\/children\/[^/]+$/.test(purePath))
      return CHILD;
    if (/^\/children\/[^/]+\/moods$/.test(purePath) && method === "POST") {
      const text = { happy: "今日心情很好", calm: "今日情绪平稳", sad: "今日有些低落", afraid: "今日有点害怕", angry: "今日有些烦躁" };
      return { mood: data.mood, moodText: text[data.mood] || "已记录", moodUpdatedAt: "刚刚更新" };
    }
    if (/^\/children\/[^/]+\/interactions$/.test(purePath))
      return CHILD.interactions;
    if (purePath === "/records")
      return { list: RECORDS };
    if (/^\/records\/[^/]+$/.test(purePath)) {
      const id = purePath.split("/")[2];
      return RECORDS.find((item) => item.id === id) || RECORDS[0];
    }
    if (purePath === "/analytics/summary")
      return buildAnalytics(query.range || "7d");
    if (purePath === "/permissions/roles")
      return { roles: PERMISSIONS.roles, members: PERMISSIONS.members };
    if (purePath === "/permissions/matrix")
      return { matrix: PERMISSIONS.matrix, security: PERMISSIONS.security };
    if (purePath === "/permissions/audit-logs")
      return { list: PERMISSIONS.audit };
    if (purePath === "/sos" && method === "POST") {
      return { ticket: "SOS-" + Date.now(), status: "created", message: "求助已发出，正在同步家属与村委值班室" };
    }
    return null;
  }
  const MockService = {
    request(payload) {
      const result = route(payload);
      if (result === null) {
        return Promise.reject(new Error(`Mock 未实现该接口：${payload.method} ${payload.path}`));
      }
      return delay(result, payload.method === "GET" ? 180 : 320);
    }
  };
  const CONFIG = {
    // 后端网关地址（真机调试请改成内网 / 公网可访问地址）
    baseURL: "http://localhost:8080/api",
    // true：使用内置 Mock 数据；false：走真实后端
    useMock: true,
    timeout: 1e4,
    tokenKey: "thb_token"
  };
  function getToken() {
    try {
      return uni.getStorageSync(CONFIG.tokenKey) || "";
    } catch (e) {
      return "";
    }
  }
  function setToken(token) {
    try {
      uni.setStorageSync(CONFIG.tokenKey, token || "");
    } catch (e) {
    }
  }
  function request(path, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    {
      return MockService.request({ method, path, query: options.params || {}, data: options.data || {} });
    }
  }
  const api = {
    config: CONFIG,
    request,
    getToken,
    setToken,
    // 一、总览看板
    dashboard: {
      overview: () => request("/dashboard/overview"),
      trend: (metric = "health", days = 7) => request("/dashboard/trend", { params: { metric, days } }),
      riskDistribution: () => request("/dashboard/risk-distribution")
    },
    // 二、AI 风险识别与分级预警
    alert: {
      list: (params = {}) => request("/alerts", { params }),
      act: (id, action, payload = {}) => request(`/alerts/${id}/actions`, { method: "POST", data: { action, ...payload } })
    },
    // 三、服药管理
    medication: {
      plans: (date) => request("/medications/plans", { params: date ? { date } : {} }),
      checkin: (id) => request(`/medications/${id}/checkin`, { method: "POST" }),
      remind: (id) => request(`/medications/${id}/remind`, { method: "POST" }),
      confirmDuplicate: (id, reason = "") => request(`/medications/${id}/duplicate-confirm`, { method: "POST", data: { reason } })
    },
    // 四、分人群关怀（留守儿童）
    child: {
      detail: (id) => request(`/children/${id}`),
      saveMood: (id, mood) => request(`/children/${id}/moods`, { method: "POST", data: { mood } }),
      interactions: (id) => request(`/children/${id}/interactions`)
    },
    // 五、健康档案
    record: {
      list: (params = {}) => request("/records", { params }),
      detail: (id) => request(`/records/${id}`)
    },
    // 六、统计与趋势看板
    analytics: {
      summary: (range) => request("/analytics/summary", { params: { range } })
    },
    // 七、权限与审计
    permission: {
      roles: () => request("/permissions/roles"),
      matrix: () => request("/permissions/matrix"),
      auditLogs: () => request("/permissions/audit-logs")
    },
    // 八、一键求助
    sos: {
      trigger: (payload) => request("/sos", { method: "POST", data: payload })
    }
  };
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$8 = {
    name: "sos-button",
    props: {
      // 悬浮按钮距底部距离（rpx）：tabBar 页面需抬高，二级页面可传 40
      offset: {
        type: Number,
        default: 140
      }
    },
    computed: {
      fabStyle() {
        return { bottom: uni.upx2px(this.offset) + "px" };
      }
    },
    data() {
      return {
        visible: false,
        sending: false,
        contactId: "family",
        contacts: [
          { id: "family", name: "家属 李敏", role: "第一联系人", phone: "138****6721", desc: "女儿 · 同镇 3 公里" },
          { id: "village", name: "村委值班室", role: "24 小时", phone: "0791-****880", desc: "青山村党群服务中心" },
          { id: "grid", name: "网格员 刘敏", role: "结对帮扶", phone: "137****8890", desc: "负责 3 号院片区" }
        ]
      };
    },
    methods: {
      openSheet() {
        this.visible = true;
        if (uni.vibrateShort)
          uni.vibrateShort({ type: "medium" });
      },
      trigger() {
        if (this.sending)
          return;
        this.sending = true;
        api.sos.trigger({ contactId: this.contactId, scene: "manual", source: "app" }).then((res) => {
          this.visible = false;
          uni.showToast({ title: res.message || "求助已发出", icon: "none", duration: 2200 });
        }).catch((err) => {
          uni.showToast({ title: err.message || "求助失败，请直接拨打电话", icon: "none" });
        }).finally(() => {
          this.sending = false;
        });
      }
    }
  };
  function _sfc_render$7(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", null, [
      vue.createElementVNode(
        "view",
        {
          class: "sos-fab",
          style: vue.normalizeStyle($options.fabStyle),
          onClick: _cache[0] || (_cache[0] = (...args) => $options.openSheet && $options.openSheet(...args))
        },
        [
          vue.createElementVNode("text", { class: "sos-fab-text" }, "SOS"),
          vue.createElementVNode("text", { class: "sos-fab-sub" }, "一键求助")
        ],
        4
        /* STYLE */
      ),
      $data.visible ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "mask",
        onClick: _cache[5] || (_cache[5] = ($event) => $data.visible = false)
      }, [
        vue.createElementVNode("view", {
          class: "sheet",
          onClick: _cache[4] || (_cache[4] = vue.withModifiers(() => {
          }, ["stop"]))
        }, [
          vue.createElementVNode("view", { class: "row-between" }, [
            vue.createElementVNode("view", { class: "flex1" }, [
              vue.createElementVNode("view", { class: "sheet-title" }, "一键求助"),
              vue.createElementVNode("view", { class: "sheet-sub" }, "将同时通知家属、村委值班室与结对网格员，并上传最近 10 秒体征数据。")
            ]),
            vue.createElementVNode("text", {
              class: "sheet-close",
              onClick: _cache[1] || (_cache[1] = ($event) => $data.visible = false)
            }, "✕")
          ]),
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.contacts, (item) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "contact-item",
                key: item.id,
                onClick: ($event) => $data.contactId = item.id
              }, [
                vue.createElementVNode("view", { class: "flex1" }, [
                  vue.createElementVNode("view", { class: "list-title" }, [
                    vue.createTextVNode(
                      vue.toDisplayString(item.name) + " ",
                      1
                      /* TEXT */
                    ),
                    vue.createElementVNode(
                      "text",
                      { class: "tag tag-soft ml8" },
                      vue.toDisplayString(item.role),
                      1
                      /* TEXT */
                    )
                  ]),
                  vue.createElementVNode(
                    "view",
                    { class: "list-sub" },
                    vue.toDisplayString(item.phone) + " · " + vue.toDisplayString(item.desc),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode(
                  "view",
                  {
                    class: vue.normalizeClass(["radio", { "radio-on": $data.contactId === item.id }])
                  },
                  null,
                  2
                  /* CLASS */
                )
              ], 8, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          )),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["btn btn-danger btn-block", { "btn-disabled": $data.sending }]),
              onClick: _cache[2] || (_cache[2] = (...args) => $options.trigger && $options.trigger(...args))
            },
            vue.toDisplayString($data.sending ? "正在呼叫…" : "立即求助"),
            3
            /* TEXT, CLASS */
          ),
          vue.createElementVNode("view", {
            class: "btn btn-ghost btn-block",
            onClick: _cache[3] || (_cache[3] = ($event) => $data.visible = false)
          }, "取消"),
          vue.createElementVNode("view", { class: "card-note" }, "求助记录会同步写入健康档案与审计日志，便于事后追溯。")
        ])
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const __easycom_0 = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["render", _sfc_render$7], ["__scopeId", "data-v-13db6e14"], ["__file", "D:/TZB/THB/frontend/components/sos-button/sos-button.vue"]]);
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  function resolveEasycom(component, easycom) {
    return typeof component === "string" ? easycom : component;
  }
  const _sfc_main$7 = {
    data() {
      return {
        updatedAt: "--:--",
        stats: [],
        crowd: [],
        risks: [],
        alerts: [],
        plans: [],
        metric: "health",
        trendMap: {},
        weekDays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
        trendTabs: [
          { key: "health", name: "健康指数" },
          { key: "medication", name: "服药依从" },
          { key: "active", name: "活跃守护" }
        ]
      };
    },
    computed: {
      currentSeries() {
        return this.trendMap[this.metric] || { label: "健康指数", unit: "分", color: "#0f9d8a", values: [] };
      },
      average() {
        const values = this.currentSeries.values;
        if (!values.length)
          return "--";
        const sum = values.reduce((total, value) => total + value, 0);
        return Math.round(sum / values.length) + this.currentSeries.unit;
      }
    },
    onLoad() {
      this.loadAll();
    },
    onPullDownRefresh() {
      this.loadAll().then(() => uni.stopPullDownRefresh());
    },
    methods: {
      loadAll() {
        return Promise.all([
          api.dashboard.overview(),
          api.dashboard.riskDistribution(),
          api.alert.list(),
          api.medication.plans(),
          api.dashboard.trend(this.metric, 7)
        ]).then(([overview, risks, alertRes, medication, trend]) => {
          this.stats = overview.stats || [];
          this.crowd = overview.crowd || [];
          this.updatedAt = overview.updatedAt || "--:--";
          this.risks = risks || [];
          this.alerts = (alertRes.list || []).slice(0, 3);
          this.plans = (medication.plans || []).slice(0, 3);
          this.trendMap = { [trend.metric]: trend };
        }).catch((err) => this.tip(err.message || "数据加载失败"));
      },
      switchMetric(key) {
        this.metric = key;
        if (this.trendMap[key])
          return;
        api.dashboard.trend(key, 7).then((trend) => {
          this.trendMap = { ...this.trendMap, [trend.metric]: trend };
        }).catch((err) => this.tip(err.message || "趋势加载失败"));
      },
      barHeight(value) {
        const values = this.currentSeries.values;
        if (!values.length)
          return "0rpx";
        const max = Math.max.apply(null, values);
        const min = Math.min.apply(null, values);
        const span = Math.max(max - min, 1);
        const ratio = (value - min) / span;
        return uni.upx2px(Math.round(70 + ratio * 170)) + "px";
      },
      percent(count, total) {
        if (!total)
          return 0;
        return Math.round(count / total * 100);
      },
      levelText(level) {
        return { high: "高危", medium: "中危", low: "低危" }[level] || "提示";
      },
      levelTag(level) {
        return { high: "tag-danger", medium: "tag-warn", low: "tag-info" }[level] || "tag-soft";
      },
      checkin(plan) {
        api.medication.checkin(plan.id).then((res) => {
          plan.status = "taken";
          plan.takenAt = res.takenAt;
          this.tip("服药打卡已记录，并已同步家属");
        }).catch((err) => this.tip(err.message || "打卡失败"));
      },
      tip(message) {
        uni.showToast({ title: message, icon: "none", duration: 2e3 });
      },
      goAlerts() {
        uni.switchTab({ url: "/pages/alerts/index" });
      },
      goMedicine() {
        uni.switchTab({ url: "/pages/medicine/index" });
      },
      goKids() {
        uni.switchTab({ url: "/pages/kids/index" });
      },
      goAnalytics() {
        uni.navigateTo({ url: "/pages/analytics/index" });
      },
      goPermissions() {
        uni.navigateTo({ url: "/pages/permissions/index" });
      }
    }
  };
  function _sfc_render$6(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_sos_button = resolveEasycom(vue.resolveDynamicComponent("sos-button"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page page-tab" }, [
      vue.createElementVNode("view", { class: "page-head" }, [
        vue.createElementVNode("view", { class: "page-title" }, "今日守护概览"),
        vue.createElementVNode(
          "view",
          { class: "page-sub" },
          "12 月 17 日 · 数据同步于 " + vue.toDisplayString($data.updatedAt) + " · 覆盖 3 个自然村",
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "head-actions" }, [
        vue.createElementVNode("view", {
          class: "btn btn-ghost",
          onClick: _cache[0] || (_cache[0] = ($event) => $options.tip("健康周报正在生成，稍后推送到家属端"))
        }, "导出健康周报"),
        vue.createElementVNode("view", {
          class: "btn btn-primary",
          onClick: _cache[1] || (_cache[1] = ($event) => $options.tip("已创建随访任务，等待网格员接单"))
        }, "发起随访")
      ]),
      vue.createElementVNode("view", { class: "stat-grid" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.stats, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "stat-card",
              key: item.key
            }, [
              vue.createElementVNode(
                "view",
                {
                  class: "stat-line",
                  style: vue.normalizeStyle({ backgroundColor: item.color })
                },
                null,
                4
                /* STYLE */
              ),
              vue.createElementVNode(
                "view",
                { class: "stat-label" },
                vue.toDisplayString(item.label),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "stat-value" }, [
                vue.createTextVNode(
                  vue.toDisplayString(item.value),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "stat-unit" },
                  vue.toDisplayString(item.unit),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "view",
                { class: "stat-foot" },
                vue.toDisplayString(item.foot),
                1
                /* TEXT */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "健康趋势"),
            vue.createElementVNode(
              "view",
              { class: "card-sub" },
              vue.toDisplayString($options.currentSeries.label) + " · 近 7 天均值 " + vue.toDisplayString($options.average),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("text", {
            class: "link",
            onClick: _cache[2] || (_cache[2] = (...args) => $options.goAnalytics && $options.goAnalytics(...args))
          }, [
            vue.createTextVNode("详情"),
            vue.createElementVNode("text", { class: "chev" }, "›")
          ])
        ]),
        vue.createElementVNode("view", { class: "seg-tabs mt20" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.trendTabs, (tab) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: vue.normalizeClass(["seg", { active: $data.metric === tab.key }]),
                key: tab.key,
                onClick: ($event) => $options.switchMetric(tab.key)
              }, vue.toDisplayString(tab.name), 11, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "chart" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($options.currentSeries.values, (value, index) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "chart-col",
                key: index
              }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: "chart-bar",
                    style: vue.normalizeStyle({ height: $options.barHeight(value), backgroundColor: $options.currentSeries.color })
                  },
                  null,
                  4
                  /* STYLE */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "chart-label" },
                  vue.toDisplayString($data.weekDays[index]),
                  1
                  /* TEXT */
                )
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "card-note" }, "数据来源：体征终端 + 语音 / 姿态采集 · 每 30 秒同步一次")
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "row-between" }, [
          vue.createElementVNode("view", { class: "card-title" }, "风险等级分布"),
          vue.createElementVNode("text", { class: "tag tag-soft" }, "AI 融合判定")
        ]),
        vue.createElementVNode("view", { class: "stack" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.risks, (risk) => {
              return vue.openBlock(), vue.createElementBlock(
                "view",
                {
                  class: "stack-item",
                  key: risk.level,
                  style: vue.normalizeStyle({ width: risk.percent + "%", backgroundColor: risk.color })
                },
                null,
                4
                /* STYLE */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "legend" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.risks, (risk) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "legend-row",
                key: risk.level
              }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: "dot",
                    style: vue.normalizeStyle({ backgroundColor: risk.color })
                  },
                  null,
                  4
                  /* STYLE */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-name" },
                  vue.toDisplayString(risk.label),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-value" },
                  vue.toDisplayString(risk.count) + " 人",
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-value" },
                  vue.toDisplayString(risk.percent) + "%",
                  1
                  /* TEXT */
                )
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "card-note" }, "置信度阈值 0.75 · 高危对象每 5 分钟复判一次")
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "实时预警"),
            vue.createElementVNode("view", { class: "card-sub" }, "按风险等级自动分级推送")
          ]),
          vue.createElementVNode("text", {
            class: "link",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.goAlerts && $options.goAlerts(...args))
          }, [
            vue.createTextVNode("全部"),
            vue.createElementVNode("text", { class: "chev" }, "›")
          ])
        ]),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.alerts, (item) => {
            return vue.openBlock(), vue.createElementBlock(
              "view",
              {
                class: vue.normalizeClass(["alert-item", "alert-" + item.level]),
                key: item.id,
                onClick: _cache[4] || (_cache[4] = (...args) => $options.goAlerts && $options.goAlerts(...args))
              },
              [
                vue.createElementVNode("view", { class: "flex1" }, [
                  vue.createElementVNode("view", { class: "alert-title" }, [
                    vue.createTextVNode(
                      vue.toDisplayString(item.person) + " · " + vue.toDisplayString(item.title) + " ",
                      1
                      /* TEXT */
                    ),
                    vue.createElementVNode(
                      "text",
                      {
                        class: vue.normalizeClass(["tag ml8", $options.levelTag(item.level)])
                      },
                      vue.toDisplayString($options.levelText(item.level)),
                      3
                      /* TEXT, CLASS */
                    )
                  ]),
                  vue.createElementVNode(
                    "view",
                    { class: "alert-desc" },
                    vue.toDisplayString(item.desc),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode(
                  "text",
                  { class: "alert-time" },
                  vue.toDisplayString(item.time),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            );
          }),
          128
          /* KEYED_FRAGMENT */
        )),
        !$data.alerts.length ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "empty"
        }, "暂无预警，一切平稳")) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "服药提醒"),
            vue.createElementVNode("view", { class: "card-sub" }, "今日待服药计划 · 点击可直接打卡")
          ]),
          vue.createElementVNode("text", {
            class: "link",
            onClick: _cache[5] || (_cache[5] = (...args) => $options.goMedicine && $options.goMedicine(...args))
          }, [
            vue.createTextVNode("全部"),
            vue.createElementVNode("text", { class: "chev" }, "›")
          ])
        ]),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.plans, (plan) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "dose-row",
              key: plan.id
            }, [
              vue.createElementVNode(
                "view",
                { class: "dose-time" },
                vue.toDisplayString(plan.time),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "flex1" }, [
                vue.createElementVNode("view", { class: "list-title" }, [
                  vue.createTextVNode(
                    vue.toDisplayString(plan.drug) + " ",
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "muted small" },
                    vue.toDisplayString(plan.dose),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  vue.toDisplayString(plan.person) + " · " + vue.toDisplayString(plan.desc),
                  1
                  /* TEXT */
                )
              ]),
              plan.status === "taken" ? (vue.openBlock(), vue.createElementBlock("text", {
                key: 0,
                class: "tag tag-ok"
              }, "已打卡")) : (vue.openBlock(), vue.createElementBlock("view", {
                key: 1,
                class: "btn btn-primary btn-sm",
                onClick: ($event) => $options.checkin(plan)
              }, "打卡", 8, ["onClick"]))
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        )),
        !$data.plans.length ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "empty"
        }, "今日暂无服药计划")) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "分人群关怀"),
            vue.createElementVNode("view", { class: "card-sub" }, "按人群标签匹配不同守护策略")
          ]),
          vue.createElementVNode("text", {
            class: "link",
            onClick: _cache[6] || (_cache[6] = (...args) => $options.goKids && $options.goKids(...args))
          }, [
            vue.createTextVNode("关怀"),
            vue.createElementVNode("text", { class: "chev" }, "›")
          ])
        ]),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.crowd, (group) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "progress-row",
              key: group.key
            }, [
              vue.createElementVNode("view", { class: "progress-head" }, [
                vue.createElementVNode(
                  "text",
                  { class: "progress-name" },
                  vue.toDisplayString(group.label),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "progress-value" },
                  vue.toDisplayString(group.count) + " / " + vue.toDisplayString(group.total) + " 人",
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "progress" }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: "progress-inner",
                    style: vue.normalizeStyle({ width: $options.percent(group.count, group.total) + "%", backgroundImage: "linear-gradient(90deg, " + group.color + "88, " + group.color + ")" })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ]),
              vue.createElementVNode(
                "view",
                { class: "list-sub" },
                vue.toDisplayString(group.note),
                1
                /* TEXT */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "quick-grid" }, [
        vue.createElementVNode("view", {
          class: "quick-card",
          onClick: _cache[7] || (_cache[7] = (...args) => $options.goAnalytics && $options.goAnalytics(...args))
        }, [
          vue.createElementVNode("view", { class: "quick-icon" }, "图"),
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "quick-title" }, "统计看板"),
            vue.createElementVNode("view", { class: "quick-sub" }, "趋势 · 处置 · 建议")
          ]),
          vue.createElementVNode("text", { class: "chev" }, "›")
        ]),
        vue.createElementVNode("view", {
          class: "quick-card",
          onClick: _cache[8] || (_cache[8] = (...args) => $options.goPermissions && $options.goPermissions(...args))
        }, [
          vue.createElementVNode("view", { class: "quick-icon quick-icon-blue" }, "权"),
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "quick-title" }, "权限管理"),
            vue.createElementVNode("view", { class: "quick-sub" }, "角色 · 审计")
          ]),
          vue.createElementVNode("text", { class: "chev" }, "›")
        ])
      ]),
      vue.createVNode(_component_sos_button)
    ]);
  }
  const PagesDashboardIndex = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["render", _sfc_render$6], ["__file", "D:/TZB/THB/frontend/pages/dashboard/index.vue"]]);
  const _sfc_main$6 = {
    data() {
      return {
        alerts: [],
        rules: [],
        filter: "all",
        filters: [
          { key: "all", name: "全部" },
          { key: "high", name: "高危" },
          { key: "medium", name: "中危" },
          { key: "low", name: "低危" }
        ]
      };
    },
    computed: {
      filteredAlerts() {
        if (this.filter === "all")
          return this.alerts;
        return this.alerts.filter((item) => item.level === this.filter);
      }
    },
    onLoad() {
      this.loadData();
    },
    methods: {
      loadData() {
        api.alert.list().then((res) => {
          this.alerts = (res.list || []).map((item) => ({ ...item, busy: false }));
          this.rules = res.rules || [];
        }).catch((err) => this.tip(err.message || "预警加载失败"));
      },
      countOf(key) {
        if (key === "all")
          return this.alerts.length;
        return this.alerts.filter((item) => item.level === key).length;
      },
      levelText(level) {
        return { high: "高危", medium: "中危", low: "低危" }[level] || "提示";
      },
      levelTag(level) {
        return { high: "tag-danger", medium: "tag-warn", low: "tag-info" }[level] || "tag-soft";
      },
      handle(alert, action) {
        if (alert.busy)
          return;
        alert.busy = true;
        api.alert.act(alert.id, action.key).then((res) => {
          if (action.key === "resolve") {
            alert.status = "已处置";
            alert.steps = alert.steps.map((step) => ({ ...step, state: "done" }));
          } else if (action.key === "dispatch") {
            alert.status = "已派单";
            alert.steps = alert.steps.map((step) => step.name === "网格员上门" ? { ...step, state: "doing" } : step);
          } else {
            alert.status = "已呼叫";
          }
          this.tip(res.message || "指令已下发");
        }).catch((err) => this.tip(err.message || "操作失败")).finally(() => {
          alert.busy = false;
        });
      },
      tip(message) {
        uni.showToast({ title: message, icon: "none", duration: 2e3 });
      }
    }
  };
  function _sfc_render$5(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_sos_button = resolveEasycom(vue.resolveDynamicComponent("sos-button"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page page-tab" }, [
      vue.createElementVNode("view", { class: "page-head" }, [
        vue.createElementVNode("view", { class: "page-title" }, "风险预警"),
        vue.createElementVNode("view", { class: "page-sub" }, "AI 多模态识别 · 分级推送 · 全流程留痕")
      ]),
      vue.createElementVNode("view", { class: "chips" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.filters, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: vue.normalizeClass(["chip", { "chip-active": $data.filter === item.key }]),
              key: item.key,
              onClick: ($event) => $data.filter = item.key
            }, vue.toDisplayString(item.name) + " " + vue.toDisplayString($options.countOf(item.key)), 11, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      (vue.openBlock(true), vue.createElementBlock(
        vue.Fragment,
        null,
        vue.renderList($options.filteredAlerts, (alert) => {
          return vue.openBlock(), vue.createElementBlock(
            "view",
            {
              class: vue.normalizeClass(["alert-card", "level-" + alert.level]),
              key: alert.id
            },
            [
              vue.createElementVNode("view", { class: "row-between" }, [
                vue.createElementVNode("view", { class: "row" }, [
                  vue.createElementVNode(
                    "view",
                    { class: "avatar" },
                    vue.toDisplayString(alert.person.substring(0, 1)),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode("view", { class: "ml12" }, [
                    vue.createElementVNode(
                      "view",
                      { class: "list-title" },
                      vue.toDisplayString(alert.person),
                      1
                      /* TEXT */
                    ),
                    vue.createElementVNode(
                      "view",
                      { class: "list-sub" },
                      vue.toDisplayString(alert.meta),
                      1
                      /* TEXT */
                    )
                  ])
                ]),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["tag", $options.levelTag(alert.level)])
                  },
                  vue.toDisplayString($options.levelText(alert.level)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              vue.createElementVNode("view", { class: "alert-title mt16" }, [
                vue.createTextVNode(
                  vue.toDisplayString(alert.title) + " ",
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "alert-time" },
                  vue.toDisplayString(alert.time),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "view",
                { class: "alert-desc" },
                vue.toDisplayString(alert.desc),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "evidence" }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList(alert.evidence, (item) => {
                    return vue.openBlock(), vue.createElementBlock(
                      "text",
                      {
                        class: "evidence-item",
                        key: item
                      },
                      vue.toDisplayString(item),
                      1
                      /* TEXT */
                    );
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ]),
              vue.createElementVNode("view", { class: "steps" }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList(alert.steps, (step) => {
                    return vue.openBlock(), vue.createElementBlock(
                      "text",
                      {
                        class: vue.normalizeClass(["step", "step-" + step.state]),
                        key: step.name
                      },
                      vue.toDisplayString(step.name),
                      3
                      /* TEXT, CLASS */
                    );
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ]),
              vue.createElementVNode("view", { class: "card-actions" }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList(alert.actions, (action) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      class: vue.normalizeClass(["btn btn-sm", [action.style === "primary" ? "btn-primary" : "btn-ghost", { "btn-disabled": alert.busy }]]),
                      key: action.key,
                      onClick: ($event) => $options.handle(alert, action)
                    }, vue.toDisplayString(action.text), 11, ["onClick"]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                )),
                vue.createElementVNode(
                  "text",
                  { class: "status-text" },
                  vue.toDisplayString(alert.status),
                  1
                  /* TEXT */
                )
              ])
            ],
            2
            /* CLASS */
          );
        }),
        128
        /* KEYED_FRAGMENT */
      )),
      !$options.filteredAlerts.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "empty"
      }, "当前筛选条件下暂无预警")) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "分级规则与推送渠道"),
        vue.createElementVNode("view", { class: "card-sub" }, "规则由村委与签约医生共同维护，可随时调整阈值"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.rules, (rule) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "rule-item",
              key: rule.level
            }, [
              vue.createElementVNode(
                "view",
                {
                  class: "rule-line",
                  style: vue.normalizeStyle({ backgroundColor: rule.color })
                },
                null,
                4
                /* STYLE */
              ),
              vue.createElementVNode("view", { class: "flex1" }, [
                vue.createElementVNode(
                  "view",
                  { class: "list-title" },
                  vue.toDisplayString(rule.label),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  vue.toDisplayString(rule.desc),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  "推送：" + vue.toDisplayString(rule.channel),
                  1
                  /* TEXT */
                )
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createVNode(_component_sos_button)
    ]);
  }
  const PagesAlertsIndex = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["render", _sfc_render$5], ["__file", "D:/TZB/THB/frontend/pages/alerts/index.vue"]]);
  const _sfc_main$5 = {
    data() {
      return {
        today: "12-17",
        plans: [],
        drugs: [],
        adherence: { rate: 0, taken: 0, total: 0 },
        duplicate: null,
        settings: { voice: true, family: true, stock: true }
      };
    },
    computed: {
      adherenceRest() {
        return Math.max(this.adherence.total - this.adherence.taken, 0);
      },
      ringStyle() {
        const rate = Math.min(Math.max(this.adherence.rate, 0), 100);
        return `conic-gradient(#0f9d8a 0 ${rate}%, #edf4f4 ${rate}% 100%)`;
      }
    },
    onLoad() {
      this.loadData();
    },
    methods: {
      loadData() {
        api.medication.plans().then((res) => {
          this.plans = (res.plans || []).map((item) => ({ ...item, reminded: false }));
          this.drugs = res.drugs || [];
          this.adherence = res.adherence || { rate: 0, taken: 0, total: 0 };
          this.duplicate = res.duplicateWarning || null;
        }).catch((err) => this.tip(err.message || "服药计划加载失败"));
      },
      checkin(plan) {
        if (plan.status === "taken") {
          this.tip("该时段已完成打卡");
          return;
        }
        api.medication.checkin(plan.id).then((res) => {
          plan.status = "taken";
          plan.takenAt = res.takenAt;
          plan.overdue = "";
          this.adherence.taken = Math.min(this.adherence.taken + 1, this.adherence.total);
          this.adherence.rate = Math.round(this.adherence.taken / this.adherence.total * 100);
          this.tip("打卡成功，已同步家属与村医");
        }).catch((err) => this.tip(err.message || "打卡失败"));
      },
      remind(plan) {
        api.medication.remind(plan.id).then((res) => {
          plan.reminded = true;
          this.tip(res.message || "已补发提醒");
        }).catch((err) => this.tip(err.message || "提醒失败"));
      },
      confirmDuplicate() {
        if (!this.duplicate)
          return;
        api.medication.confirmDuplicate("M-1200", "家属确认按医嘱服用").then((res) => {
          this.duplicate = null;
          this.tip(res.message || "已报备签约医生");
        }).catch((err) => this.tip(err.message || "操作失败"));
      },
      contactDoctor() {
        this.tip("正在呼叫签约医生 陈医生…");
      },
      toggle(key, event) {
        this.settings[key] = event.detail.value;
        this.tip("设置已保存");
      },
      drugPercent(drug) {
        return Math.min(Math.round(drug.remain / 30 * 100), 100);
      },
      tip(message) {
        uni.showToast({ title: message, icon: "none", duration: 2e3 });
      }
    }
  };
  function _sfc_render$4(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_sos_button = resolveEasycom(vue.resolveDynamicComponent("sos-button"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page page-tab" }, [
      vue.createElementVNode("view", { class: "page-head" }, [
        vue.createElementVNode("view", { class: "page-title" }, "服药管理"),
        vue.createElementVNode("view", { class: "page-sub" }, "定时提醒 · 打卡留痕 · 漏服与重复服药干预")
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "row" }, [
          vue.createElementVNode(
            "view",
            {
              class: "ring",
              style: vue.normalizeStyle({ backgroundImage: $options.ringStyle })
            },
            [
              vue.createElementVNode("view", { class: "ring-inner" }, [
                vue.createElementVNode(
                  "text",
                  { class: "ring-value" },
                  vue.toDisplayString($data.adherence.rate) + "%",
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("text", { class: "ring-label" }, "今日依从率")
              ])
            ],
            4
            /* STYLE */
          ),
          vue.createElementVNode("view", { class: "ml16 flex1" }, [
            vue.createElementVNode(
              "view",
              { class: "list-title" },
              "今日已完成 " + vue.toDisplayString($data.adherence.taken) + " / " + vue.toDisplayString($data.adherence.total) + " 次",
              1
              /* TEXT */
            ),
            vue.createElementVNode("view", { class: "list-sub" }, "本周漏服集中在午间 12:00 时段，建议提前 30 分钟提醒。"),
            vue.createElementVNode("view", { class: "row mt12" }, [
              vue.createElementVNode(
                "text",
                { class: "tag tag-ok" },
                "按时 " + vue.toDisplayString($data.adherence.taken),
                1
                /* TEXT */
              ),
              vue.createElementVNode(
                "text",
                { class: "tag tag-warn ml8" },
                "待服 " + vue.toDisplayString($options.adherenceRest),
                1
                /* TEXT */
              )
            ])
          ])
        ])
      ]),
      $data.duplicate ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "card duplicate-card"
      }, [
        vue.createElementVNode("view", { class: "row-between" }, [
          vue.createElementVNode("view", { class: "row" }, [
            vue.createElementVNode("view", { class: "warn-icon" }, "!"),
            vue.createElementVNode("view", { class: "ml12" }, [
              vue.createElementVNode("view", { class: "list-title" }, "重复服药风险"),
              vue.createElementVNode(
                "view",
                { class: "list-sub" },
                vue.toDisplayString($data.duplicate.drug) + " · " + vue.toDisplayString($data.duplicate.gap),
                1
                /* TEXT */
              )
            ])
          ]),
          vue.createElementVNode("text", { class: "tag tag-warn" }, "待确认")
        ]),
        vue.createElementVNode("view", { class: "card-actions" }, [
          vue.createElementVNode("view", {
            class: "btn btn-primary btn-sm",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.confirmDuplicate && $options.confirmDuplicate(...args))
          }, "确认本次服用"),
          vue.createElementVNode("view", {
            class: "btn btn-ghost btn-sm",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.contactDoctor && $options.contactDoctor(...args))
          }, "联系签约医生")
        ])
      ])) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "今日服药计划"),
            vue.createElementVNode(
              "view",
              { class: "card-sub" },
              "共 " + vue.toDisplayString($data.plans.length) + " 个时段 · 支持打卡与补提醒",
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode(
            "text",
            { class: "tag tag-soft" },
            vue.toDisplayString($data.today),
            1
            /* TEXT */
          )
        ]),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.plans, (plan) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "plan-item",
              key: plan.id
            }, [
              vue.createElementVNode("view", { class: "plan-time" }, [
                vue.createElementVNode(
                  "text",
                  { class: "plan-clock" },
                  vue.toDisplayString(plan.time),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["plan-dot", "dot-" + plan.status])
                  },
                  null,
                  2
                  /* CLASS */
                )
              ]),
              vue.createElementVNode("view", { class: "flex1" }, [
                vue.createElementVNode(
                  "view",
                  { class: "list-title" },
                  vue.toDisplayString(plan.drug),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  vue.toDisplayString(plan.person) + " · " + vue.toDisplayString(plan.dose) + " · " + vue.toDisplayString(plan.desc),
                  1
                  /* TEXT */
                ),
                plan.status === "taken" ? (vue.openBlock(), vue.createElementBlock(
                  "view",
                  {
                    key: 0,
                    class: "list-sub"
                  },
                  "已服 " + vue.toDisplayString(plan.takenAt),
                  1
                  /* TEXT */
                )) : vue.createCommentVNode("v-if", true),
                plan.status === "overdue" ? (vue.openBlock(), vue.createElementBlock(
                  "view",
                  {
                    key: 1,
                    class: "list-sub danger-text"
                  },
                  vue.toDisplayString(plan.overdue),
                  1
                  /* TEXT */
                )) : vue.createCommentVNode("v-if", true),
                plan.reminded ? (vue.openBlock(), vue.createElementBlock("view", {
                  key: 2,
                  class: "list-sub"
                }, "已补发提醒")) : vue.createCommentVNode("v-if", true)
              ]),
              vue.createElementVNode("view", { class: "plan-action" }, [
                plan.status === "taken" ? (vue.openBlock(), vue.createElementBlock("text", {
                  key: 0,
                  class: "tag tag-ok"
                }, "已完成")) : plan.status === "overdue" ? (vue.openBlock(), vue.createElementBlock("view", {
                  key: 1,
                  class: "btn btn-primary btn-sm",
                  onClick: ($event) => $options.checkin(plan)
                }, "立即打卡", 8, ["onClick"])) : (vue.openBlock(), vue.createElementBlock("view", {
                  key: 2,
                  class: "btn btn-ghost btn-sm",
                  onClick: ($event) => $options.remind(plan)
                }, "提醒", 8, ["onClick"]))
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        )),
        !$data.plans.length ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "empty"
        }, "今日暂无服药计划")) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "药品库存"),
        vue.createElementVNode("view", { class: "card-sub" }, "库存不足 7 天时自动提醒家属补药"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.drugs, (drug) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "progress-row",
              key: drug.name
            }, [
              vue.createElementVNode("view", { class: "progress-head" }, [
                vue.createElementVNode("text", { class: "progress-name" }, [
                  vue.createTextVNode(
                    vue.toDisplayString(drug.name) + " ",
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "muted small" },
                    vue.toDisplayString(drug.person),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["progress-value", { "danger-text": drug.state === "warn" }])
                  },
                  "剩余 " + vue.toDisplayString(drug.remain) + " 片 / " + vue.toDisplayString(drug.days) + " 天",
                  3
                  /* TEXT, CLASS */
                )
              ]),
              vue.createElementVNode("view", { class: "progress" }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: vue.normalizeClass(["progress-inner", { "progress-warn": drug.state === "warn" }]),
                    style: vue.normalizeStyle({ width: $options.drugPercent(drug) + "%" })
                  },
                  null,
                  6
                  /* CLASS, STYLE */
                )
              ]),
              vue.createElementVNode(
                "view",
                { class: "list-sub" },
                vue.toDisplayString(drug.spec),
                1
                /* TEXT */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "提醒设置"),
        vue.createElementVNode("view", { class: "card-sub" }, "设置对当前守护对象生效，可随时调整"),
        vue.createElementVNode("view", { class: "toggle-row" }, [
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "list-title" }, "语音播报提醒"),
            vue.createElementVNode("view", { class: "list-sub" }, "到点由终端语音播报药名与剂量")
          ]),
          vue.createElementVNode("switch", {
            checked: $data.settings.voice,
            color: "#0f9d8a",
            onChange: _cache[2] || (_cache[2] = ($event) => $options.toggle("voice", $event))
          }, null, 40, ["checked"])
        ]),
        vue.createElementVNode("view", { class: "toggle-row" }, [
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "list-title" }, "同步通知家属"),
            vue.createElementVNode("view", { class: "list-sub" }, "打卡与漏服结果实时推送家属端")
          ]),
          vue.createElementVNode("switch", {
            checked: $data.settings.family,
            color: "#0f9d8a",
            onChange: _cache[3] || (_cache[3] = ($event) => $options.toggle("family", $event))
          }, null, 40, ["checked"])
        ]),
        vue.createElementVNode("view", { class: "toggle-row" }, [
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "list-title" }, "库存不足预警"),
            vue.createElementVNode("view", { class: "list-sub" }, "剩余不足 7 天时提醒补药")
          ]),
          vue.createElementVNode("switch", {
            checked: $data.settings.stock,
            color: "#0f9d8a",
            onChange: _cache[4] || (_cache[4] = ($event) => $options.toggle("stock", $event))
          }, null, 40, ["checked"])
        ])
      ]),
      vue.createVNode(_component_sos_button)
    ]);
  }
  const PagesMedicineIndex = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$4], ["__file", "D:/TZB/THB/frontend/pages/medicine/index.vue"]]);
  const _sfc_main$4 = {
    data() {
      return {
        profile: {
          name: "",
          meta: "",
          guardians: [],
          mood: "",
          moodText: "",
          moodUpdatedAt: "",
          screening: [],
          care: []
        },
        interactions: [],
        moods: [
          { key: "happy", label: "开心" },
          { key: "calm", label: "平稳" },
          { key: "sad", label: "低落" },
          { key: "afraid", label: "害怕" },
          { key: "angry", label: "烦躁" }
        ]
      };
    },
    onLoad() {
      this.loadData();
    },
    methods: {
      loadData() {
        api.child.detail("C-01").then((profile) => {
          this.profile = profile;
          this.interactions = profile.interactions || [];
        }).catch((err) => this.tip(err.message || "儿童档案加载失败"));
      },
      recordMood(mood) {
        if (this.profile.mood === mood.key)
          return;
        api.child.saveMood(this.profile.id || "C-01", mood.key).then((res) => {
          this.profile.mood = res.mood;
          this.profile.moodText = res.moodText;
          this.profile.moodUpdatedAt = res.moodUpdatedAt;
          this.tip(`已记录：${mood.label}`);
        }).catch((err) => this.tip(err.message || "记录失败"));
      },
      scoreClass(value) {
        if (value < 60)
          return "progress-danger";
        if (value < 80)
          return "progress-warn";
        return "";
      },
      tip(message) {
        uni.showToast({ title: message, icon: "none", duration: 2e3 });
      }
    }
  };
  function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_sos_button = resolveEasycom(vue.resolveDynamicComponent("sos-button"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page page-tab" }, [
      vue.createElementVNode("view", { class: "page-head" }, [
        vue.createElementVNode("view", { class: "page-title" }, "儿童关怀"),
        vue.createElementVNode("view", { class: "page-sub" }, "情绪识别 · AI 陪伴 · 家校对护")
      ]),
      vue.createElementVNode("view", { class: "kid-banner" }, [
        vue.createElementVNode("view", { class: "row" }, [
          vue.createElementVNode(
            "view",
            { class: "kid-avatar" },
            vue.toDisplayString(($data.profile.name || "·").substring(0, 1)),
            1
            /* TEXT */
          ),
          vue.createElementVNode("view", { class: "flex1 ml16" }, [
            vue.createElementVNode(
              "view",
              { class: "kid-name" },
              vue.toDisplayString($data.profile.name || "加载中"),
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "view",
              { class: "kid-meta" },
              vue.toDisplayString($data.profile.meta),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("text", { class: "kid-tag" }, "留守儿童")
        ]),
        vue.createElementVNode("view", { class: "kid-guardians" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.profile.guardians, (person) => {
              return vue.openBlock(), vue.createElementBlock(
                "text",
                {
                  class: "kid-guardian",
                  key: person
                },
                vue.toDisplayString(person),
                1
                /* TEXT */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "kid-mood-line" }, [
          vue.createTextVNode(" 当前情绪："),
          vue.createElementVNode(
            "text",
            { class: "kid-mood" },
            vue.toDisplayString($data.profile.moodText),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "text",
            { class: "kid-mood-time" },
            vue.toDisplayString($data.profile.moodUpdatedAt),
            1
            /* TEXT */
          )
        ])
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "今日情绪打卡"),
            vue.createElementVNode("view", { class: "card-sub" }, "由照护人选择，AI 会结合语音与互动记录综合判断")
          ])
        ]),
        vue.createElementVNode("view", { class: "mood-row" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.moods, (item) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: vue.normalizeClass(["mood", { "mood-selected": $data.profile.mood === item.key }]),
                key: item.key,
                onClick: ($event) => $options.recordMood(item)
              }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: vue.normalizeClass(["face", "face-" + item.key])
                  },
                  [
                    vue.createElementVNode("view", { class: "face-eye face-eye-left" }),
                    vue.createElementVNode("view", { class: "face-eye face-eye-right" }),
                    vue.createElementVNode("view", { class: "face-mouth" })
                  ],
                  2
                  /* CLASS */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "mood-label" },
                  vue.toDisplayString(item.label),
                  1
                  /* TEXT */
                )
              ], 10, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "card-note" }, "情绪数据仅用于关怀服务与风险研判，不会对外公开。")
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "关怀评估"),
        vue.createElementVNode("view", { class: "card-sub" }, "近 7 天综合评分 · 低于 60 分自动生成关怀任务"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.profile.screening, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "progress-row",
              key: item.key
            }, [
              vue.createElementVNode("view", { class: "progress-head" }, [
                vue.createElementVNode(
                  "text",
                  { class: "progress-name" },
                  vue.toDisplayString(item.label),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "progress-value" },
                  vue.toDisplayString(item.value) + " 分 · " + vue.toDisplayString(item.note),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "progress" }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: vue.normalizeClass(["progress-inner", $options.scoreClass(item.value)]),
                    style: vue.normalizeStyle({ width: item.value + "%" })
                  },
                  null,
                  6
                  /* CLASS, STYLE */
                )
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "互动记录"),
        vue.createElementVNode("view", { class: "card-sub" }, "语音陪伴、家属通话与老师连线全程留痕"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.interactions, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "timeline-item",
              key: item.time + item.title
            }, [
              vue.createElementVNode("view", { class: "timeline-axis" }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: vue.normalizeClass(["timeline-dot", "timeline-" + item.state])
                  },
                  null,
                  2
                  /* CLASS */
                ),
                vue.createElementVNode("view", { class: "timeline-line" })
              ]),
              vue.createElementVNode("view", { class: "flex1" }, [
                vue.createElementVNode("view", { class: "row-between" }, [
                  vue.createElementVNode(
                    "view",
                    { class: "list-title" },
                    vue.toDisplayString(item.title),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "list-sub" },
                    vue.toDisplayString(item.time),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  vue.toDisplayString(item.desc),
                  1
                  /* TEXT */
                )
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "关怀计划"),
        vue.createElementVNode("view", { class: "card-sub" }, "按周执行的固定动作，完成后自动计入考核"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.profile.care, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "care-item",
              key: item.title
            }, [
              vue.createElementVNode(
                "view",
                {
                  class: vue.normalizeClass(["care-check", { "care-done": item.done }])
                },
                vue.toDisplayString(item.done ? "✓" : ""),
                3
                /* TEXT, CLASS */
              ),
              vue.createElementVNode("view", { class: "flex1 ml12" }, [
                vue.createElementVNode(
                  "view",
                  { class: "list-title" },
                  vue.toDisplayString(item.title),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  vue.toDisplayString(item.desc),
                  1
                  /* TEXT */
                )
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createVNode(_component_sos_button)
    ]);
  }
  const PagesKidsIndex = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$3], ["__file", "D:/TZB/THB/frontend/pages/kids/index.vue"]]);
  const _sfc_main$3 = {
    data() {
      return {
        records: [],
        keyword: "",
        filter: "all",
        selectedId: "R-001",
        filters: [
          { key: "all", name: "全部" },
          { key: "high", name: "高危" },
          { key: "chronic", name: "慢病" },
          { key: "child", name: "儿童" }
        ]
      };
    },
    computed: {
      filteredRecords() {
        const keyword = this.keyword.trim();
        return this.records.filter((record) => {
          const matchFilter = this.filter === "all" || this.filter === "high" && record.level === "high" || this.filter === "chronic" && record.tags.indexOf("慢病") > -1 || this.filter === "child" && record.tags.indexOf("儿童") > -1;
          const matchKeyword = !keyword || record.name.indexOf(keyword) > -1 || record.address.indexOf(keyword) > -1 || record.tags.join("").indexOf(keyword) > -1;
          return matchFilter && matchKeyword;
        });
      }
    },
    onLoad() {
      api.record.list().then((res) => {
        this.records = res.list || [];
        if (this.records.length && !this.records.some((item) => item.id === this.selectedId)) {
          this.selectedId = this.records[0].id;
        }
      }).catch((err) => this.tip(err.message || "档案加载失败"));
    },
    methods: {
      toggle(record) {
        this.selectedId = this.selectedId === record.id ? "" : record.id;
      },
      levelText(level) {
        return { high: "高危", medium: "中危", low: "低危" }[level] || "平稳";
      },
      levelTag(level) {
        return { high: "tag-danger", medium: "tag-warn", low: "tag-info" }[level] || "tag-soft";
      },
      tip(message) {
        uni.showToast({ title: message, icon: "none", duration: 2e3 });
      }
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_sos_button = resolveEasycom(vue.resolveDynamicComponent("sos-button"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page page-tab" }, [
      vue.createElementVNode("view", { class: "page-head" }, [
        vue.createElementVNode("view", { class: "page-title" }, "健康档案"),
        vue.createElementVNode("view", { class: "page-sub" }, "一人一档 · 体征 / 用药 / 随访全量留存")
      ]),
      vue.createElementVNode("view", { class: "search" }, [
        vue.createElementVNode("text", { class: "search-icon" }, "搜"),
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "search-input",
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $data.keyword = $event),
            placeholder: "搜索姓名、住址或标签",
            "placeholder-class": "search-holder"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.keyword]
        ])
      ]),
      vue.createElementVNode("view", { class: "chips" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.filters, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: vue.normalizeClass(["chip", { "chip-active": $data.filter === item.key }]),
              key: item.key,
              onClick: ($event) => $data.filter = item.key
            }, vue.toDisplayString(item.name), 11, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      (vue.openBlock(true), vue.createElementBlock(
        vue.Fragment,
        null,
        vue.renderList($options.filteredRecords, (record) => {
          return vue.openBlock(), vue.createElementBlock("view", {
            class: "record-card",
            key: record.id
          }, [
            vue.createElementVNode("view", {
              class: "row-between",
              onClick: ($event) => $options.toggle(record)
            }, [
              vue.createElementVNode("view", { class: "row flex1" }, [
                vue.createElementVNode(
                  "view",
                  { class: "avatar" },
                  vue.toDisplayString(record.name.substring(0, 1)),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", { class: "ml12 flex1" }, [
                  vue.createElementVNode(
                    "view",
                    { class: "list-title" },
                    vue.toDisplayString(record.name),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "view",
                    { class: "list-sub" },
                    vue.toDisplayString(record.meta) + " · " + vue.toDisplayString(record.address),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              vue.createElementVNode(
                "text",
                {
                  class: vue.normalizeClass(["tag", $options.levelTag(record.level)])
                },
                vue.toDisplayString($options.levelText(record.level)),
                3
                /* TEXT, CLASS */
              ),
              vue.createElementVNode(
                "text",
                { class: "chev" },
                vue.toDisplayString($data.selectedId === record.id ? "⌃" : "›"),
                1
                /* TEXT */
              )
            ], 8, ["onClick"]),
            vue.createElementVNode("view", { class: "record-tags" }, [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList(record.tags, (tag) => {
                  return vue.openBlock(), vue.createElementBlock(
                    "text",
                    {
                      class: "tag tag-soft",
                      key: tag
                    },
                    vue.toDisplayString(tag),
                    1
                    /* TEXT */
                  );
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            $data.selectedId === record.id ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "record-detail"
            }, [
              vue.createElementVNode("view", { class: "divider" }),
              vue.createElementVNode("view", { class: "vital-grid" }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList(record.vitals, (vital) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      class: "vital-card",
                      key: vital.label
                    }, [
                      vue.createElementVNode(
                        "view",
                        { class: "vital-label" },
                        vue.toDisplayString(vital.label),
                        1
                        /* TEXT */
                      ),
                      vue.createElementVNode(
                        "view",
                        {
                          class: vue.normalizeClass(["vital-value", "vital-" + vital.state])
                        },
                        vue.toDisplayString(vital.value),
                        3
                        /* TEXT, CLASS */
                      ),
                      vue.createElementVNode(
                        "view",
                        { class: "vital-unit" },
                        vue.toDisplayString(vital.unit),
                        1
                        /* TEXT */
                      )
                    ]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ]),
              vue.createElementVNode("view", { class: "detail-block" }, [
                vue.createElementVNode("view", { class: "detail-title" }, "长期用药"),
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList(record.meds, (med) => {
                    return vue.openBlock(), vue.createElementBlock(
                      "view",
                      {
                        class: "list-sub",
                        key: med
                      },
                      "· " + vue.toDisplayString(med),
                      1
                      /* TEXT */
                    );
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ]),
              vue.createElementVNode("view", { class: "detail-block" }, [
                vue.createElementVNode("view", { class: "detail-title" }, "随访记录"),
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList(record.history, (item) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      class: "history-item",
                      key: item.date + item.title
                    }, [
                      vue.createElementVNode(
                        "text",
                        { class: "history-date" },
                        vue.toDisplayString(item.date),
                        1
                        /* TEXT */
                      ),
                      vue.createElementVNode("view", { class: "flex1" }, [
                        vue.createElementVNode(
                          "view",
                          { class: "list-title" },
                          vue.toDisplayString(item.title),
                          1
                          /* TEXT */
                        ),
                        vue.createElementVNode(
                          "view",
                          { class: "list-sub" },
                          vue.toDisplayString(item.desc),
                          1
                          /* TEXT */
                        )
                      ])
                    ]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ]),
              vue.createElementVNode("view", { class: "detail-block" }, [
                vue.createElementVNode("view", { class: "detail-title" }, "联系与授权"),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  "家属：" + vue.toDisplayString(record.guardian),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  "联系电话：" + vue.toDisplayString(record.phone),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "card-actions" }, [
                vue.createElementVNode("view", {
                  class: "btn btn-primary btn-sm",
                  onClick: _cache[1] || (_cache[1] = vue.withModifiers(($event) => $options.tip("已向家属发送档案查看申请"), ["stop"]))
                }, "申请查看完整档案"),
                vue.createElementVNode("view", {
                  class: "btn btn-ghost btn-sm",
                  onClick: vue.withModifiers(($event) => $options.tip("正在呼叫 " + record.guardian), ["stop"])
                }, "联系家属", 8, ["onClick"])
              ])
            ])) : vue.createCommentVNode("v-if", true)
          ]);
        }),
        128
        /* KEYED_FRAGMENT */
      )),
      !$options.filteredRecords.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "empty"
      }, "没有匹配的档案")) : vue.createCommentVNode("v-if", true),
      vue.createVNode(_component_sos_button)
    ]);
  }
  const PagesRecordsIndex = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__file", "D:/TZB/THB/frontend/pages/records/index.vue"]]);
  const _sfc_main$2 = {
    data() {
      return {
        range: "7d",
        ranges: [
          { key: "7d", name: "近 7 天" },
          { key: "30d", name: "近 30 天" },
          { key: "90d", name: "近 90 天" }
        ],
        summary: {
          kpis: [],
          trend: { labels: [], values: [] },
          risk: [],
          moods: [],
          services: [],
          suggestions: []
        }
      };
    },
    computed: {
      riskTotal() {
        return this.summary.risk.reduce((total, item) => total + item.count, 0);
      }
    },
    onLoad() {
      this.loadSummary();
    },
    methods: {
      loadSummary() {
        api.analytics.summary(this.range).then((data) => {
          this.summary = data;
        }).catch((err) => this.tip(err.message || "看板数据加载失败"));
      },
      switchRange(key) {
        if (this.range === key)
          return;
        this.range = key;
        this.loadSummary();
      },
      barHeight(value) {
        const values = this.summary.trend.values;
        if (!values.length)
          return "0rpx";
        const max = Math.max.apply(null, values);
        const ratio = max ? value / max : 0;
        return uni.upx2px(Math.round(50 + ratio * 170)) + "px";
      },
      riskPercent(count) {
        if (!this.riskTotal)
          return 0;
        return Math.round(count / this.riskTotal * 100);
      },
      tip(message) {
        uni.showToast({ title: message, icon: "none", duration: 2e3 });
      }
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_sos_button = resolveEasycom(vue.resolveDynamicComponent("sos-button"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "page-head" }, [
        vue.createElementVNode("view", { class: "page-title" }, "统计看板"),
        vue.createElementVNode("view", { class: "page-sub" }, "守护覆盖 · 处置效率 · 服务结构")
      ]),
      vue.createElementVNode("view", { class: "chips" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.ranges, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: vue.normalizeClass(["chip", { "chip-active": $data.range === item.key }]),
              key: item.key,
              onClick: ($event) => $options.switchRange(item.key)
            }, vue.toDisplayString(item.name), 11, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "stat-grid" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.summary.kpis, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "stat-card",
              key: item.label
            }, [
              vue.createElementVNode("view", {
                class: "stat-line",
                style: { "background-color": "#0f9d8a" }
              }),
              vue.createElementVNode(
                "view",
                { class: "stat-label" },
                vue.toDisplayString(item.label),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "stat-value" }, [
                vue.createTextVNode(
                  vue.toDisplayString(item.value),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "stat-unit" },
                  vue.toDisplayString(item.unit),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "view",
                { class: "stat-foot" },
                vue.toDisplayString(item.foot),
                1
                /* TEXT */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "预警处置量趋势"),
            vue.createElementVNode("view", { class: "card-sub" }, "单位：件 · 处置率保持在 98% 以上")
          ]),
          vue.createElementVNode("text", { class: "tag tag-ok" }, "稳定")
        ]),
        vue.createElementVNode("view", { class: "chart" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.summary.trend.values, (value, index) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "chart-col",
                key: index
              }, [
                vue.createElementVNode(
                  "text",
                  { class: "chart-number" },
                  vue.toDisplayString(value),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  {
                    class: "chart-bar",
                    style: vue.normalizeStyle({ height: $options.barHeight(value) })
                  },
                  null,
                  4
                  /* STYLE */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "chart-label" },
                  vue.toDisplayString($data.summary.trend.labels[index]),
                  1
                  /* TEXT */
                )
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "风险等级分布"),
        vue.createElementVNode("view", { class: "stack" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.summary.risk, (item) => {
              return vue.openBlock(), vue.createElementBlock(
                "view",
                {
                  class: "stack-item",
                  key: item.label,
                  style: vue.normalizeStyle({ width: $options.riskPercent(item.count) + "%", backgroundColor: item.color })
                },
                null,
                4
                /* STYLE */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "legend" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.summary.risk, (item) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "legend-row",
                key: item.label
              }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: "dot",
                    style: vue.normalizeStyle({ backgroundColor: item.color })
                  },
                  null,
                  4
                  /* STYLE */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-name" },
                  vue.toDisplayString(item.label),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-value" },
                  vue.toDisplayString(item.count) + " 人次",
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-value" },
                  vue.toDisplayString($options.riskPercent(item.count)) + "%",
                  1
                  /* TEXT */
                )
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "情绪分布"),
        vue.createElementVNode("view", { class: "card-sub" }, "基于语音情绪识别与照护人打卡合并计算"),
        vue.createElementVNode("view", { class: "stack" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.summary.moods, (item) => {
              return vue.openBlock(), vue.createElementBlock(
                "view",
                {
                  class: "stack-item",
                  key: item.label,
                  style: vue.normalizeStyle({ width: item.value + "%", backgroundColor: item.color })
                },
                null,
                4
                /* STYLE */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "legend" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.summary.moods, (item) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "legend-row",
                key: item.label
              }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: "dot",
                    style: vue.normalizeStyle({ backgroundColor: item.color })
                  },
                  null,
                  4
                  /* STYLE */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-name" },
                  vue.toDisplayString(item.label),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "legend-value" },
                  vue.toDisplayString(item.value) + "%",
                  1
                  /* TEXT */
                )
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "服务开展情况"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.summary.services, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "progress-row",
              key: item.label
            }, [
              vue.createElementVNode("view", { class: "progress-head" }, [
                vue.createElementVNode(
                  "text",
                  { class: "progress-name" },
                  vue.toDisplayString(item.label),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "progress-value" },
                  vue.toDisplayString(item.count) + " 次",
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "progress" }, [
                vue.createElementVNode(
                  "view",
                  {
                    class: "progress-inner",
                    style: vue.normalizeStyle({ width: item.percent + "%" })
                  },
                  null,
                  4
                  /* STYLE */
                )
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "智能改进建议"),
        vue.createElementVNode("view", { class: "card-sub" }, "由 AI 结合预警与处置数据生成，可一键转为随访任务"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.summary.suggestions, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "suggest-item",
              key: item.title
            }, [
              vue.createElementVNode(
                "view",
                {
                  class: vue.normalizeClass(["suggest-line", "suggest-" + item.level])
                },
                null,
                2
                /* CLASS */
              ),
              vue.createElementVNode("view", { class: "flex1" }, [
                vue.createElementVNode(
                  "view",
                  { class: "list-title" },
                  vue.toDisplayString(item.title),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  vue.toDisplayString(item.desc),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", {
                class: "btn btn-ghost btn-sm",
                onClick: _cache[0] || (_cache[0] = ($event) => $options.tip("已生成随访任务，可在预警页查看"))
              }, "转任务")
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createVNode(_component_sos_button, { offset: 40 })
    ]);
  }
  const PagesAnalyticsIndex = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__file", "D:/TZB/THB/frontend/pages/analytics/index.vue"]]);
  const _sfc_main$1 = {
    data() {
      return {
        roles: [],
        members: [],
        matrix: [],
        auditLogs: [],
        security: { twoFactor: true, watermark: true, maskPhone: true, sessionMinutes: 30 }
      };
    },
    onLoad() {
      this.loadData();
    },
    methods: {
      loadData() {
        Promise.all([api.permission.roles(), api.permission.matrix(), api.permission.auditLogs()]).then(([roleRes, matrixRes, auditRes]) => {
          this.roles = roleRes.roles || [];
          this.members = roleRes.members || [];
          this.matrix = matrixRes.matrix || [];
          this.security = matrixRes.security || this.security;
          this.auditLogs = auditRes.list || [];
        }).catch((err) => this.tip(err.message || "权限数据加载失败"));
      },
      cellClass(value) {
        if (value === "读写")
          return "cell-write";
        if (value === "无")
          return "cell-none";
        return "";
      },
      toggle(key, event) {
        this.security[key] = event.detail.value;
        this.tip("安全策略已更新");
      },
      tip(message) {
        uni.showToast({ title: message, icon: "none", duration: 2e3 });
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_sos_button = resolveEasycom(vue.resolveDynamicComponent("sos-button"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "page-head" }, [
        vue.createElementVNode("view", { class: "page-title" }, "权限管理"),
        vue.createElementVNode("view", { class: "page-sub" }, "角色分级 · 数据最小可见 · 全量审计留痕")
      ]),
      vue.createElementVNode("view", { class: "tip-bar" }, " 当前身份：村委管理员 · 可管理 4 类角色、128 名守护对象 "),
      vue.createElementVNode("view", { class: "role-grid" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.roles, (role) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "role-card",
              key: role.id
            }, [
              vue.createElementVNode("view", { class: "row-between" }, [
                vue.createElementVNode(
                  "view",
                  { class: "list-title" },
                  vue.toDisplayString(role.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "role-count" },
                  vue.toDisplayString(role.count) + " 人",
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "view",
                { class: "list-sub" },
                vue.toDisplayString(role.desc),
                1
                /* TEXT */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-head" }, [
          vue.createElementVNode("view", null, [
            vue.createElementVNode("view", { class: "card-title" }, "成员列表"),
            vue.createElementVNode("view", { class: "card-sub" }, "按最小必要原则授权，离岗自动回收")
          ]),
          vue.createElementVNode("text", {
            class: "link",
            onClick: _cache[0] || (_cache[0] = ($event) => $options.tip("已生成邀请链接，有效期 24 小时"))
          }, "邀请成员")
        ]),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.members, (member) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "list-item",
              key: member.name
            }, [
              vue.createElementVNode(
                "view",
                { class: "avatar" },
                vue.toDisplayString(member.name.substring(0, 1)),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "flex1 ml12" }, [
                vue.createElementVNode("view", { class: "list-title" }, [
                  vue.createTextVNode(
                    vue.toDisplayString(member.name) + " ",
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "tag tag-soft ml8" },
                    vue.toDisplayString(member.role),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  vue.toDisplayString(member.scope) + " · " + vue.toDisplayString(member.phone),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "text",
                {
                  class: vue.normalizeClass(["tag", member.state === "在线" ? "tag-ok" : "tag-soft"])
                },
                vue.toDisplayString(member.state),
                3
                /* TEXT, CLASS */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "权限矩阵"),
        vue.createElementVNode("view", { class: "card-sub" }, "读写 / 只读 / 本人 / 无 四级控制，按模块独立配置"),
        vue.createElementVNode("view", { class: "matrix" }, [
          vue.createElementVNode("view", { class: "matrix-row matrix-head" }, [
            vue.createElementVNode("text", { class: "matrix-cell cell-module" }, "模块"),
            vue.createElementVNode("text", { class: "matrix-cell" }, "管理员"),
            vue.createElementVNode("text", { class: "matrix-cell" }, "医生"),
            vue.createElementVNode("text", { class: "matrix-cell" }, "网格员"),
            vue.createElementVNode("text", { class: "matrix-cell" }, "家属")
          ]),
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.matrix, (row) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "matrix-row",
                key: row.module
              }, [
                vue.createElementVNode(
                  "text",
                  { class: "matrix-cell cell-module" },
                  vue.toDisplayString(row.module),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["matrix-cell", $options.cellClass(row.admin)])
                  },
                  vue.toDisplayString(row.admin),
                  3
                  /* TEXT, CLASS */
                ),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["matrix-cell", $options.cellClass(row.doctor)])
                  },
                  vue.toDisplayString(row.doctor),
                  3
                  /* TEXT, CLASS */
                ),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["matrix-cell", $options.cellClass(row.grid)])
                  },
                  vue.toDisplayString(row.grid),
                  3
                  /* TEXT, CLASS */
                ),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["matrix-cell", $options.cellClass(row.family)])
                  },
                  vue.toDisplayString(row.family),
                  3
                  /* TEXT, CLASS */
                )
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "安全策略"),
        vue.createElementVNode("view", { class: "card-sub" }, "面向等保二级要求，默认全部开启"),
        vue.createElementVNode("view", { class: "toggle-row" }, [
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "list-title" }, "二次验证"),
            vue.createElementVNode("view", { class: "list-sub" }, "导出档案、修改权限时需短信验证")
          ]),
          vue.createElementVNode("switch", {
            checked: $data.security.twoFactor,
            color: "#0f9d8a",
            onChange: _cache[1] || (_cache[1] = ($event) => $options.toggle("twoFactor", $event))
          }, null, 40, ["checked"])
        ]),
        vue.createElementVNode("view", { class: "toggle-row" }, [
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "list-title" }, "页面水印"),
            vue.createElementVNode("view", { class: "list-sub" }, "展示操作人账号与时间，防止拍照外传")
          ]),
          vue.createElementVNode("switch", {
            checked: $data.security.watermark,
            color: "#0f9d8a",
            onChange: _cache[2] || (_cache[2] = ($event) => $options.toggle("watermark", $event))
          }, null, 40, ["checked"])
        ]),
        vue.createElementVNode("view", { class: "toggle-row" }, [
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "list-title" }, "手机号脱敏"),
            vue.createElementVNode("view", { class: "list-sub" }, "列表仅展示前三位与后四位")
          ]),
          vue.createElementVNode("switch", {
            checked: $data.security.maskPhone,
            color: "#0f9d8a",
            onChange: _cache[3] || (_cache[3] = ($event) => $options.toggle("maskPhone", $event))
          }, null, 40, ["checked"])
        ]),
        vue.createElementVNode("view", { class: "toggle-row" }, [
          vue.createElementVNode("view", { class: "flex1" }, [
            vue.createElementVNode("view", { class: "list-title" }, "无操作自动退出"),
            vue.createElementVNode(
              "view",
              { class: "list-sub" },
              "当前设置：" + vue.toDisplayString($data.security.sessionMinutes) + " 分钟",
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", {
            class: "btn btn-ghost btn-sm",
            onClick: _cache[4] || (_cache[4] = ($event) => $options.tip("可在后台策略中心统一调整"))
          }, "调整")
        ])
      ]),
      vue.createElementVNode("view", { class: "card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "审计日志"),
        vue.createElementVNode("view", { class: "card-sub" }, "所有敏感操作可追溯到人、设备与时间"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.auditLogs, (log) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "audit-item",
              key: log.time + log.name
            }, [
              vue.createElementVNode("view", { class: "audit-dot" }),
              vue.createElementVNode("view", { class: "flex1" }, [
                vue.createElementVNode(
                  "view",
                  { class: "list-title" },
                  vue.toDisplayString(log.name) + " · " + vue.toDisplayString(log.action),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  { class: "list-sub" },
                  "对象：" + vue.toDisplayString(log.target),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode(
                "text",
                { class: "audit-time" },
                vue.toDisplayString(log.time),
                1
                /* TEXT */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        )),
        vue.createElementVNode("view", {
          class: "btn btn-ghost btn-block",
          onClick: _cache[5] || (_cache[5] = ($event) => $options.tip("审计日志导出任务已提交"))
        }, "导出审计日志")
      ]),
      vue.createVNode(_component_sos_button, { offset: 40 })
    ]);
  }
  const PagesPermissionsIndex = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__file", "D:/TZB/THB/frontend/pages/permissions/index.vue"]]);
  __definePage("pages/dashboard/index", PagesDashboardIndex);
  __definePage("pages/alerts/index", PagesAlertsIndex);
  __definePage("pages/medicine/index", PagesMedicineIndex);
  __definePage("pages/kids/index", PagesKidsIndex);
  __definePage("pages/records/index", PagesRecordsIndex);
  __definePage("pages/analytics/index", PagesAnalyticsIndex);
  __definePage("pages/permissions/index", PagesPermissionsIndex);
  const _sfc_main = {
    onLaunch() {
      formatAppLog("log", "at App.vue:5", "[乡邻守护] App Launch");
    },
    onShow() {
      formatAppLog("log", "at App.vue:8", "[乡邻守护] App Show");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "D:/TZB/THB/frontend/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return { app };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
