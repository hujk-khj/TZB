/**
 * 乡邻守护 · 后端服务（v1.2）
 * 技术栈：Node.js(22) + Express + MySQL 8
 * 接口契约：见 frontend/API.md
 * 统一响应信封：{ code, message, data }，code 为 0 表示成功
 *
 * v1.2 接口治理：入参统一校验、可选分页、错误中间件（非法 JSON→400 / 超限→413）、请求日志、优雅退出
 */
const express = require('express');
const { pool, waitForDb } = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 8080);
const API_PREFIX = '/api';

app.disable('x-powered-by');

// 请求日志
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`[api] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(0)}ms`);
  });
  next();
});

// CORS：uni-app H5 本地联调需要
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  res.header('X-Content-Type-Options', 'nosniff');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: '1mb' }));

// ---------------- 工具函数 ----------------
const ok = (res, data) => res.json({ code: 0, message: 'ok', data });
const fail = (res, status, message) => res.status(status).json({ code: status, message, data: null });
const asyncHlp = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function nowHHmm() {
  return new Date().toLocaleTimeString('zh-CN', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Shanghai'
  });
}

function isValidDateStr(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// 读取 JSON 请求体，必须是普通对象（允许空体）
function readBody(req) {
  const body = req.body;
  if (body === undefined || body === null) return {};
  if (typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, '请求体需为 JSON 对象');
  }
  return body;
}

// 读取请求体字符串字段并校验类型与长度
function readString(value, name, { max = 255, required = false, fallback = '' } = {}) {
  if (value === undefined || value === null) {
    if (required) throw new ApiError(400, `${name} 不能为空`);
    return fallback;
  }
  if (typeof value !== 'string') throw new ApiError(400, `${name} 需为字符串`);
  const v = value.trim();
  if (required && !v) throw new ApiError(400, `${name} 不能为空`);
  if (v.length > max) throw new ApiError(400, `${name} 长度不能超过 ${max}`);
  return v;
}

// 读取查询参数单值字符串
function readQueryString(value, name, { max = 64 } = {}) {
  if (value === undefined || value === '') return '';
  if (typeof value !== 'string') throw new ApiError(400, `${name} 只能传一个值`);
  if (value.length > max) throw new ApiError(400, `${name} 长度不能超过 ${max}`);
  return value;
}

// 查询参数整数校验，非法抛 400
function parseIntStrict(raw, name, { min = 1, max = Number.MAX_SAFE_INTEGER, fallback } = {}) {
  if (raw === undefined || raw === '') return fallback;
  if (Array.isArray(raw)) throw new ApiError(400, `${name} 只能传一个值`);
  const s = String(raw);
  if (!/^-?\d+$/.test(s)) throw new ApiError(400, `${name} 必须为整数`);
  const n = Number(s);
  if (!Number.isSafeInteger(n) || n < min || n > max) {
    throw new ApiError(400, `${name} 需在 ${min}-${max} 之间`);
  }
  return n;
}

// 解析可选分页 page / pageSize；都不传返回 null（保持不分页）
function parsePaging(query) {
  const hasPage = query.page !== undefined && query.page !== '';
  const hasSize = query.pageSize !== undefined && query.pageSize !== '';
  if (!hasPage && !hasSize) return null;
  const page = parseIntStrict(query.page, 'page', { min: 1, max: 100000, fallback: 1 });
  const pageSize = parseIntStrict(query.pageSize, 'pageSize', { min: 1, max: 100, fallback: 20 });
  return { page, pageSize };
}

function paginate(list, paging) {
  const total = list.length;
  if (!paging) return { list, total };
  const start = (paging.page - 1) * paging.pageSize;
  return {
    list: list.slice(start, start + paging.pageSize),
    total,
    page: paging.page,
    pageSize: paging.pageSize
  };
}

const MOOD_TEXT = {
  happy: '今日心情很好',
  calm: '今日情绪平稳',
  sad: '今日有些低落',
  afraid: '今日有点害怕',
  angry: '今日有些烦躁'
};

const router = express.Router();

// ---------------- 健康检查 ----------------
router.get('/health', asyncHlp(async (req, res) => {
  const [rows] = await pool.query('SELECT 1 AS ok');
  ok(res, { status: 'up', db: rows[0].ok === 1, time: new Date().toISOString() });
}));

// ================= 一、总览看板 =================
router.get('/dashboard/overview', asyncHlp(async (req, res) => {
  const [stats] = await pool.query('SELECT * FROM dashboard_stats ORDER BY sort_order');
  const [crowd] = await pool.query('SELECT * FROM crowd_groups ORDER BY sort_order');
  ok(res, {
    updatedAt: nowHHmm(),
    village: '青山村',
    stats: stats.map(s => ({ key: s.key, label: s.label, value: s.value, unit: s.unit, foot: s.foot, color: s.color })),
    crowd: crowd.map(c => ({ key: c.key, label: c.label, count: c.count, total: c.total, note: c.note, color: c.color }))
  });
}));

router.get('/dashboard/trend', asyncHlp(async (req, res) => {
  const metric = readQueryString(req.query.metric, 'metric', { max: 16 }) || 'health';
  if (!['health', 'medication', 'active'].includes(metric)) {
    throw new ApiError(400, 'metric 仅支持 health / medication / active');
  }
  const days = parseIntStrict(req.query.days, 'days', { min: 1, max: 90, fallback: 7 });
  const [rows] = await pool.query('SELECT * FROM trend_series WHERE metric = ?', [metric]);
  const row = rows[0];
  if (!row) return fail(res, 404, '趋势指标不存在');
  let values = Array.isArray(row.values) ? row.values : [];
  if (values.length > days) values = values.slice(values.length - days);
  ok(res, { metric: row.metric, label: row.label, unit: row.unit, color: row.color, values });
}));

router.get('/dashboard/risk-distribution', asyncHlp(async (req, res) => {
  const [rows] = await pool.query('SELECT level, label, count, percent, color FROM risk_distribution ORDER BY sort_order');
  ok(res, rows);
}));

// ================= 二、AI 风险识别与分级预警 =================
router.get('/alerts', asyncHlp(async (req, res) => {
  const level = readQueryString(req.query.level, 'level', { max: 16 });
  if (level && !['all', 'high', 'medium', 'low'].includes(level)) {
    throw new ApiError(400, 'level 仅支持 all / high / medium / low');
  }
  const paging = parsePaging(req.query);
  const params = [];
  let sql = 'SELECT * FROM alerts';
  if (level && level !== 'all') {
    sql += ' WHERE level = ?';
    params.push(level);
  }
  sql += ' ORDER BY sort_order';
  const [rows] = await pool.query(sql, params);
  const [rules] = await pool.query('SELECT level, label, `desc`, channel, color FROM alert_rules ORDER BY sort_order');
  const items = rows.map(a => ({
    id: a.id, level: a.level, person: a.person, meta: a.meta, title: a.title, time: a.time,
    desc: a.desc, evidence: a.evidence || [], steps: a.steps || [], actions: a.actions || [], status: a.status
  }));
  const paged = paginate(items, paging);
  const payload = { list: paged.list, rules, total: paged.total };
  if (paging) {
    payload.page = paged.page;
    payload.pageSize = paged.pageSize;
  }
  ok(res, payload);
}));

router.post('/alerts/:id/actions', asyncHlp(async (req, res) => {
  const { id } = req.params;
  const body = readBody(req);
  const { action } = body;
  const remark = readString(body.remark, 'remark', { max: 255, fallback: '' });
  if (!['call', 'dispatch', 'resolve'].includes(action)) {
    throw new ApiError(400, 'action 仅支持 call / dispatch / resolve');
  }
  const [rows] = await pool.query('SELECT id FROM alerts WHERE id = ?', [id]);
  if (!rows.length) return fail(res, 404, '预警不存在');

  await pool.query('INSERT INTO alert_actions (alert_id, action, remark) VALUES (?, ?, ?)', [id, action, remark]);
  const newStatus = action === 'resolve' ? '已处置' : '跟进中';
  await pool.query('UPDATE alerts SET status = ? WHERE id = ?', [newStatus, id]);
  ok(res, { id, action, status: 'success', message: '指令已下发' });
}));

// ================= 三、服药管理 =================
router.get('/medications/plans', asyncHlp(async (req, res) => {
  const date = readQueryString(req.query.date, 'date', { max: 10 });
  let rows;
  let usedDate;
  if (date) {
    if (!isValidDateStr(date)) throw new ApiError(400, 'date 格式需为 YYYY-MM-DD 的有效日期');
    [rows] = await pool.query('SELECT * FROM medication_plans WHERE plan_date = ? ORDER BY sort_order', [date]);
    usedDate = date;
  } else {
    [rows] = await pool.query(
      'SELECT * FROM medication_plans WHERE plan_date = (SELECT MAX(plan_date) FROM medication_plans) ORDER BY sort_order'
    );
    usedDate = rows[0] ? rows[0].plan_date : new Date().toISOString().slice(0, 10);
  }
  const [drugs] = await pool.query(
    'SELECT name, spec, person, remain, days, state FROM drug_stocks ORDER BY sort_order'
  );

  const total = rows.length;
  const taken = rows.filter(r => r.status === 'taken').length;
  const adherence = { rate: total ? Math.round((taken / total) * 100) : 0, taken, total };

  const dupPlan = rows.find(r => r.duplicate_gap);
  const duplicateWarning = dupPlan ? { planId: dupPlan.id, drug: dupPlan.drug, gap: dupPlan.duplicate_gap } : null;

  ok(res, {
    date: usedDate,
    adherence,
    duplicateWarning,
    plans: rows.map(p => {
      const item = {
        id: p.id, time: p.time, drug: p.drug, dose: p.dose, person: p.person,
        desc: p.desc, status: p.status
      };
      if (p.status === 'taken' && p.taken_at) item.takenAt = p.taken_at;
      if (p.status === 'overdue' && p.overdue) item.overdue = p.overdue;
      return item;
    }),
    drugs
  });
}));

router.post('/medications/:id/checkin', asyncHlp(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT * FROM medication_plans WHERE id = ?', [id]);
  if (!rows.length) return fail(res, 404, '服药计划不存在');
  const plan = rows[0];
  if (plan.status === 'taken') {
    return ok(res, { id, status: 'taken', takenAt: plan.taken_at || nowHHmm(), message: '该时段已完成打卡' });
  }
  const takenAt = nowHHmm();
  await pool.query(
    "UPDATE medication_plans SET status = 'taken', taken_at = ?, overdue = NULL WHERE id = ?",
    [takenAt, id]
  );
  await pool.query(
    "INSERT INTO medication_events (plan_id, event_type, payload) VALUES (?, 'checkin', JSON_OBJECT('takenAt', ?))",
    [id, takenAt]
  );
  ok(res, { id, status: 'taken', takenAt, message: '服药打卡已记录' });
}));

router.post('/medications/:id/remind', asyncHlp(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT id FROM medication_plans WHERE id = ?', [id]);
  if (!rows.length) return fail(res, 404, '服药计划不存在');
  await pool.query(
    "INSERT INTO medication_events (plan_id, event_type, payload) VALUES (?, 'remind', JSON_OBJECT('source', 'api'))",
    [id]
  );
  ok(res, { id, status: 'reminded', message: '已向家属与本人终端推送提醒' });
}));

router.post('/medications/:id/duplicate-confirm', asyncHlp(async (req, res) => {
  const { id } = req.params;
  const reason = readString(readBody(req).reason, 'reason', { max: 255, fallback: '' });
  const [rows] = await pool.query('SELECT id FROM medication_plans WHERE id = ?', [id]);
  if (!rows.length) return fail(res, 404, '服药计划不存在');
  await pool.query('UPDATE medication_plans SET duplicate_gap = NULL WHERE id = ?', [id]);
  await pool.query(
    "INSERT INTO medication_events (plan_id, event_type, payload) VALUES (?, 'duplicate-confirm', JSON_OBJECT('reason', ?))",
    [id, reason]
  );
  ok(res, { id, status: 'confirmed', message: '重复服药已报备签约医生' });
}));

// ================= 四、分人群关怀（留守儿童） =================
async function getChild(id) {
  const [rows] = await pool.query('SELECT * FROM children WHERE id = ?', [id]);
  return rows[0] || null;
}

router.get('/children/:id', asyncHlp(async (req, res) => {
  const child = await getChild(req.params.id);
  if (!child) return fail(res, 404, '儿童档案不存在');
  const [screening] = await pool.query(
    'SELECT `key`, label, value, note FROM child_screening WHERE child_id = ? ORDER BY sort_order', [child.id]
  );
  const [interactions] = await pool.query(
    'SELECT `time`, title, `desc`, state FROM child_interactions WHERE child_id = ? ORDER BY sort_order', [child.id]
  );
  const [care] = await pool.query(
    'SELECT title, `desc`, done FROM child_care WHERE child_id = ? ORDER BY sort_order', [child.id]
  );
  ok(res, {
    id: child.id,
    name: child.name,
    meta: child.meta,
    guardians: child.guardians || [],
    mood: child.mood,
    moodText: child.mood_text,
    moodUpdatedAt: child.mood_updated_at,
    screening,
    interactions,
    care: care.map(c => ({ title: c.title, desc: c.desc, done: !!c.done }))
  });
}));

router.post('/children/:id/moods', asyncHlp(async (req, res) => {
  const { id } = req.params;
  const { mood } = readBody(req);
  if (typeof mood !== 'string' || !MOOD_TEXT[mood]) {
    throw new ApiError(400, 'mood 仅支持 happy / calm / sad / afraid / angry');
  }
  const child = await getChild(id);
  if (!child) return fail(res, 404, '儿童档案不存在');
  const moodText = MOOD_TEXT[mood];
  await pool.query(
    'UPDATE children SET mood = ?, mood_text = ?, mood_updated_at = ? WHERE id = ?',
    [mood, moodText, '刚刚更新', id]
  );
  ok(res, { mood, moodText, moodUpdatedAt: '刚刚更新' });
}));

router.get('/children/:id/interactions', asyncHlp(async (req, res) => {
  const child = await getChild(req.params.id);
  if (!child) return fail(res, 404, '儿童档案不存在');
  const [rows] = await pool.query(
    'SELECT `time`, title, `desc`, state FROM child_interactions WHERE child_id = ? ORDER BY sort_order', [child.id]
  );
  ok(res, rows);
}));

// ================= 五、健康档案 =================
async function hydrateRecords(rows) {
  if (!rows.length) return [];
  const ids = rows.map(r => r.id);
  const [vitals] = await pool.query('SELECT * FROM record_vitals WHERE record_id IN (?) ORDER BY sort_order', [ids]);
  const [meds] = await pool.query('SELECT * FROM record_meds WHERE record_id IN (?) ORDER BY sort_order', [ids]);
  const [history] = await pool.query('SELECT * FROM record_history WHERE record_id IN (?) ORDER BY sort_order', [ids]);
  const group = (list, key) => list.reduce((acc, item) => {
    (acc[item[key]] = acc[item[key]] || []).push(item);
    return acc;
  }, {});
  const vMap = group(vitals, 'record_id');
  const mMap = group(meds, 'record_id');
  const hMap = group(history, 'record_id');
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    meta: r.meta,
    tags: r.tags || [],
    level: r.level,
    phone: r.phone,
    address: r.address,
    guardian: r.guardian,
    vitals: (vMap[r.id] || []).map(v => ({ label: v.label, value: v.value, unit: v.unit, state: v.state })),
    meds: (mMap[r.id] || []).map(m => m.content),
    history: (hMap[r.id] || []).map(h => ({ date: h.date, title: h.title, desc: h.desc }))
  }));
}

router.get('/records', asyncHlp(async (req, res) => {
  const level = readQueryString(req.query.level, 'level', { max: 16 });
  if (level && !['high', 'medium', 'low'].includes(level)) {
    throw new ApiError(400, 'level 仅支持 high / medium / low');
  }
  const keyword = readQueryString(req.query.keyword, 'keyword', { max: 50 });
  const paging = parsePaging(req.query);
  const params = [];
  let sql = 'SELECT * FROM health_records';
  if (level) {
    sql += ' WHERE level = ?';
    params.push(level);
  }
  sql += ' ORDER BY sort_order';
  const [rows] = await pool.query(sql, params);
  let list = await hydrateRecords(rows);
  if (keyword) {
    const kw = keyword.toLowerCase();
    list = list.filter(r =>
      r.name.toLowerCase().includes(kw) ||
      r.address.toLowerCase().includes(kw) ||
      r.tags.some(t => String(t).toLowerCase().includes(kw))
    );
  }
  const paged = paginate(list, paging);
  const payload = { list: paged.list, total: paged.total };
  if (paging) {
    payload.page = paged.page;
    payload.pageSize = paged.pageSize;
  }
  ok(res, payload);
}));

router.get('/records/:id', asyncHlp(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM health_records WHERE id = ?', [req.params.id]);
  if (!rows.length) return fail(res, 404, '健康档案不存在');
  const [record] = await hydrateRecords(rows);
  ok(res, record);
}));

// ================= 六、统计与趋势看板 =================
router.get('/analytics/summary', asyncHlp(async (req, res) => {
  const range = readQueryString(req.query.range, 'range', { max: 8 }) || '7d';
  if (!['7d', '30d', '90d'].includes(range)) {
    throw new ApiError(400, 'range 仅支持 7d / 30d / 90d');
  }
  const factor = range === '30d' ? 4.2 : range === '90d' ? 12 : 1;
  const [[cfg]] = await pool.query('SELECT * FROM analytics_config WHERE id = 1');
  if (!cfg) return fail(res, 500, '统计基线数据未初始化');
  const [riskBase] = await pool.query('SELECT label, count, color FROM risk_distribution ORDER BY sort_order');
  const trend = range === '7d' ? cfg.trend_7d : cfg.trend_4w;
  ok(res, {
    range,
    kpis: cfg.kpis,
    trend,
    risk: riskBase.map(r => ({ label: r.label, count: Math.round(r.count * factor), color: r.color })),
    moods: cfg.moods,
    services: cfg.services,
    suggestions: cfg.suggestions
  });
}));

// ================= 七、权限与审计 =================
router.get('/permissions/roles', asyncHlp(async (req, res) => {
  const [roles] = await pool.query('SELECT id, name, `count`, `desc` FROM roles ORDER BY sort_order');
  const [members] = await pool.query('SELECT name, role, scope, phone, state FROM members ORDER BY sort_order');
  ok(res, { roles, members });
}));

router.get('/permissions/matrix', asyncHlp(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT module, admin_p, doctor_p, grid_p, family_p FROM permission_matrix ORDER BY sort_order'
  );
  const [[sec]] = await pool.query('SELECT * FROM security_policy WHERE id = 1');
  ok(res, {
    matrix: rows.map(r => ({
      module: r.module, admin: r.admin_p, doctor: r.doctor_p, grid: r.grid_p, family: r.family_p
    })),
    security: mapSecurity(sec)
  });
}));

router.get('/permissions/audit-logs', asyncHlp(async (req, res) => {
  const paging = parsePaging(req.query);
  const [rows] = await pool.query('SELECT `time`, name, action, target FROM audit_logs ORDER BY sort_order');
  const paged = paginate(rows, paging);
  const payload = { list: paged.list, total: paged.total };
  if (paging) {
    payload.page = paged.page;
    payload.pageSize = paged.pageSize;
  }
  ok(res, payload);
}));

// ================= 八、一键求助 =================
router.post('/sos', asyncHlp(async (req, res) => {
  const body = readBody(req);
  const { contactId } = body;
  const scene = readString(body.scene, 'scene', { max: 16, fallback: 'manual' });
  const source = readString(body.source, 'source', { max: 16, fallback: 'app' }) || 'app';
  if (!['family', 'village', 'grid'].includes(contactId)) {
    throw new ApiError(400, 'contactId 仅支持 family / village / grid');
  }
  if (!['manual', 'fallback'].includes(scene)) {
    throw new ApiError(400, 'scene 仅支持 manual / fallback');
  }
  const ticket = 'SOS-' + Date.now();
  await pool.query(
    'INSERT INTO sos_tickets (ticket, contact_id, scene, source) VALUES (?, ?, ?, ?)',
    [ticket, contactId, scene, source]
  );
  ok(res, { ticket, status: 'created', message: '求助已发出，正在同步家属与村委值班室' });
}));

// ================= 九、运营动作（v1.1：原前端占位按钮） =================
const genCode = prefix => `${prefix}-${Date.now()}`;

const mapSecurity = sec => ({
  twoFactor: !!(sec && sec.two_factor),
  sessionMinutes: sec ? sec.session_minutes : 30,
  watermark: !!(sec && sec.watermark),
  maskPhone: !!(sec && sec.mask_phone)
});

// 9.1 导出健康周报
router.post('/reports/health-weekly', asyncHlp(async (req, res) => {
  const ticket = genCode('RPT');
  await pool.query(
    "INSERT INTO export_tasks (ticket, type, status, payload) VALUES (?, 'health_weekly', 'queued', JSON_OBJECT('source', 'api'))",
    [ticket]
  );
  ok(res, { ticket, type: 'health_weekly', status: 'queued', message: '健康周报正在生成，稍后推送到家属端' });
}));

// 9.2 发起随访 / 看板建议转任务
router.post('/followups', asyncHlp(async (req, res) => {
  const body = readBody(req);
  const title = readString(body.title, 'title', { max: 128, fallback: '常规随访' }) || '常规随访';
  const desc = readString(body.desc, 'desc', { max: 255, fallback: '' });
  const level = readString(body.level, 'level', { max: 16, fallback: '' });
  const source = readString(body.source, 'source', { max: 32, fallback: 'dashboard' }) || 'dashboard';
  if (level && !['high', 'medium', 'low'].includes(level)) {
    throw new ApiError(400, 'level 仅支持 high / medium / low');
  }
  const code = genCode('FU');
  await pool.query(
    'INSERT INTO followup_tasks (code, title, `desc`, level, source) VALUES (?, ?, ?, ?, ?)',
    [code, title, desc, level, source]
  );
  const message = source === 'analytics' ? '已生成随访任务，可在预警页查看' : '已创建随访任务，等待网格员接单';
  ok(res, { id: code, title, status: 'pending', message });
}));

// 9.3 联系签约医生 / 家属（呼叫留痕）
router.post('/contacts/call', asyncHlp(async (req, res) => {
  const body = readBody(req);
  const { scene } = body;
  const target = readString(body.target, 'target', { max: 64, required: true });
  const refId = readString(body.refId, 'refId', { max: 32, fallback: '' }) || null;
  if (!['doctor', 'guardian'].includes(scene)) {
    throw new ApiError(400, 'scene 仅支持 doctor / guardian');
  }
  const code = genCode('CALL');
  await pool.query(
    'INSERT INTO call_logs (code, scene, target, ref_id) VALUES (?, ?, ?, ?)',
    [code, scene, target, refId]
  );
  const message = scene === 'doctor' ? `正在呼叫签约医生 ${target}` : `正在呼叫 ${target}`;
  ok(res, { id: code, scene, target, status: 'calling', message });
}));

// 9.4 服药提醒设置
const mapMedSettings = row => ({
  voice: !!(row && row.voice),
  family: !!(row && row.family),
  stock: !!(row && row.stock)
});

router.get('/medications/settings', asyncHlp(async (req, res) => {
  const [[row]] = await pool.query('SELECT * FROM medication_settings WHERE id = 1');
  ok(res, mapMedSettings(row));
}));

router.put('/medications/settings', asyncHlp(async (req, res) => {
  const body = readBody(req);
  const [[cur]] = await pool.query('SELECT * FROM medication_settings WHERE id = 1');
  const next = mapMedSettings(cur);
  let updated = 0;
  for (const key of ['voice', 'family', 'stock']) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== 'boolean') throw new ApiError(400, `${key} 需为布尔值`);
    next[key] = body[key];
    updated++;
  }
  if (!updated) throw new ApiError(400, '至少提供一个字段：voice / family / stock（布尔值）');
  await pool.query(
    'UPDATE medication_settings SET voice = ?, family = ?, stock = ? WHERE id = 1',
    [next.voice ? 1 : 0, next.family ? 1 : 0, next.stock ? 1 : 0]
  );
  ok(res, { ...next, message: '设置已保存' });
}));

// 9.5 申请查看完整档案
router.post('/records/:id/access-requests', asyncHlp(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT id FROM health_records WHERE id = ?', [id]);
  if (!rows.length) return fail(res, 404, '健康档案不存在');
  const code = genCode('AR');
  await pool.query(
    "INSERT INTO record_access_requests (code, record_id) VALUES (?, ?)",
    [code, id]
  );
  ok(res, { id: code, recordId: id, status: 'pending', message: '已向家属发送档案查看申请' });
}));

// 9.6 邀请成员（24 小时有效）
router.post('/permissions/invites', asyncHlp(async (req, res) => {
  const role = readString(readBody(req).role, 'role', { max: 16, fallback: 'family' }) || 'family';
  if (!['admin', 'doctor', 'grid', 'family'].includes(role)) {
    throw new ApiError(400, 'role 仅支持 admin / doctor / grid / family');
  }
  const code = 'INV-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const [result] = await pool.query(
    'INSERT INTO invites (code, role, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR))',
    [code, role]
  );
  const [[row]] = await pool.query(
    "SELECT DATE_FORMAT(expires_at, '%Y-%m-%d %H:%i') AS expiresAt FROM invites WHERE id = ?",
    [result.insertId]
  );
  ok(res, { code, role, expiresAt: row.expiresAt, message: '已生成邀请链接，有效期 24 小时' });
}));

// 9.7 更新安全策略
router.put('/permissions/security', asyncHlp(async (req, res) => {
  const body = readBody(req);
  const [[cur]] = await pool.query('SELECT * FROM security_policy WHERE id = 1');
  const next = mapSecurity(cur);
  let updated = 0;
  for (const key of ['twoFactor', 'watermark', 'maskPhone']) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== 'boolean') throw new ApiError(400, `${key} 需为布尔值`);
    next[key] = body[key];
    updated++;
  }
  if (body.sessionMinutes !== undefined) {
    if (typeof body.sessionMinutes !== 'number' || !Number.isInteger(body.sessionMinutes) ||
        body.sessionMinutes < 5 || body.sessionMinutes > 480) {
      throw new ApiError(400, 'sessionMinutes 需为 5-480 的整数');
    }
    next.sessionMinutes = body.sessionMinutes;
    updated++;
  }
  if (!updated) throw new ApiError(400, '至少提供一个字段：twoFactor / watermark / maskPhone / sessionMinutes');
  await pool.query(
    'UPDATE security_policy SET two_factor = ?, session_minutes = ?, watermark = ?, mask_phone = ? WHERE id = 1',
    [next.twoFactor ? 1 : 0, next.sessionMinutes, next.watermark ? 1 : 0, next.maskPhone ? 1 : 0]
  );
  ok(res, { security: next, message: '安全策略已更新' });
}));

// 9.8 导出审计日志
router.post('/permissions/audit-logs/export', asyncHlp(async (req, res) => {
  const ticket = genCode('AUD');
  await pool.query(
    "INSERT INTO export_tasks (ticket, type, status, payload) VALUES (?, 'audit_logs', 'queued', JSON_OBJECT('source', 'api'))",
    [ticket]
  );
  ok(res, { ticket, type: 'audit_logs', status: 'queued', message: '审计日志导出任务已提交' });
}));

// 挂载到 /api
app.use(API_PREFIX, router);

// 404 / 错误处理
app.use((req, res) => fail(res, 404, `接口不存在：${req.method} ${req.path}`));
app.use((err, req, res, next) => {
  if (err instanceof ApiError) return fail(res, err.status, err.message);
  if (err && err.type === 'entity.parse.failed') return fail(res, 400, '请求体不是合法的 JSON');
  if (err && err.type === 'entity.too.large') return fail(res, 413, '请求体过大（上限 1MB）');
  console.error('[error]', err);
  fail(res, 500, '服务异常，请稍后重试');
});

let server = null;

function shutdown(signal) {
  console.log(`[api] 收到 ${signal}，准备优雅退出…`);
  const force = setTimeout(() => process.exit(0), 8000);
  force.unref();
  if (!server) return process.exit(0);
  server.close(async () => {
    try { await pool.end(); } catch (err) { /* 忽略关闭异常 */ }
    process.exit(0);
  });
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', err => console.error('[unhandledRejection]', err));
process.on('uncaughtException', err => console.error('[uncaughtException]', err));

waitForDb().then(() => {
  server = app.listen(PORT, () => console.log(`[api] 乡邻守护后端已启动：http://localhost:${PORT}${API_PREFIX}`));
  server.on('error', err => {
    console.error('[api] 端口监听失败：', err.message);
    process.exit(1);
  });
}).catch(err => {
  console.error('[api] 启动失败：', err.message);
  process.exit(1);
});
