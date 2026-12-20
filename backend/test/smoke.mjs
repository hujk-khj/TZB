/**
 * 后端接口冒烟测试（零依赖，Node 22 自带 fetch）
 * 用法：先启动服务（docker compose up -d），再执行 npm test
 * 注意：会写入数据库（测试数据），建议在干净种子环境运行
 */
const BASE = (process.env.API_BASE || 'http://127.0.0.1:8080/api').replace(/\/$/, '');

let passed = 0;
const failures = [];

async function call(method, path, { body, raw } = {}) {
  const opts = { method, headers: {} };
  if (raw !== undefined) {
    opts.body = raw;
    opts.headers['Content-Type'] = 'application/json';
  } else if (body !== undefined) {
    opts.body = JSON.stringify(body);
    opts.headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(BASE + path, opts);
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = { _raw: text }; }
  return { status: res.status, body: json };
}

function check(name, cond, extra) {
  if (cond) {
    passed++;
    console.log(`  PASS ${name}`);
  } else {
    failures.push(name);
    console.log(`  FAIL ${name}${extra ? ' :: ' + extra : ''}`);
  }
}

async function main() {
  console.log(`目标：${BASE}\n`);

  console.log('[0] 健康检查');
  {
    const r = await call('GET', '/health');
    check('GET /health -> 200 code0 db:true', r.status === 200 && r.body.code === 0 && r.body.data.db === true);
  }

  console.log('[1] 总览看板');
  {
    const r = await call('GET', '/dashboard/overview');
    const d = r.body.data;
    check('overview: 4 stats + 3 crowd + color',
      r.status === 200 && d.stats.length === 4 && d.crowd.length === 3 && d.stats.every(s => s.color) && d.village === '青山村');

    const r1 = await call('GET', '/dashboard/trend?metric=medication&days=7');
    check('trend: medication 7 points + color', r1.status === 200 && r1.body.data.metric === 'medication' && r1.body.data.values.length === 7 && !!r1.body.data.color);
    const r2 = await call('GET', '/dashboard/trend?metric=health&days=3');
    check('trend: days=3 -> 3 points', r2.status === 200 && r2.body.data.values.length === 3);
    const r3 = await call('GET', '/dashboard/trend?metric=bad');
    check('trend: invalid metric -> 400', r3.status === 400 && r3.body.code === 400 && r3.body.data === null);
    const r4 = await call('GET', '/dashboard/trend?days=abc');
    check('trend: non-numeric days -> 400', r4.status === 400);

    const r5 = await call('GET', '/dashboard/risk-distribution');
    check('risk-distribution: 4 levels + color + 100%',
      r5.status === 200 && r5.body.data.length === 4 && r5.body.data.reduce((a, b) => a + b.percent, 0) === 100 && r5.body.data.every(x => x.color));
  }

  console.log('[2] 风险预警');
  {
    const r = await call('GET', '/alerts');
    const d = r.body.data;
    check('alerts: list>=3, rules 3, total', r.status === 200 && d.list.length >= 3 && d.rules.length === 3 && typeof d.total === 'number' && d.page === undefined);
    check('alerts: actions(3) & steps present', d.list.every(a => Array.isArray(a.actions) && a.actions.length === 3 && Array.isArray(a.steps)) && d.rules.every(x => x.color));

    const r1 = await call('GET', '/alerts?level=high');
    check('alerts?level=high filters', r1.status === 200 && r1.body.data.list.length >= 1 && r1.body.data.list.every(a => a.level === 'high'));

    const r2 = await call('GET', '/alerts?page=1&pageSize=2');
    check('alerts pagination', r2.status === 200 && r2.body.data.list.length === 2 && r2.body.data.total >= 3 && r2.body.data.page === 1 && r2.body.data.pageSize === 2);

    const r3 = await call('GET', '/alerts?level=urgent');
    check('alerts invalid level -> 400', r3.status === 400);
    const r4 = await call('GET', '/alerts?pageSize=0');
    check('alerts pageSize=0 -> 400', r4.status === 400);

    const id = 'AL-20241217-03';
    const a1 = await call('POST', `/alerts/${id}/actions`, { body: { action: 'resolve', remark: 'smoke 测试处置' } });
    check('alert resolve -> success', a1.status === 200 && a1.body.data.status === 'success' && a1.body.data.action === 'resolve');
    const a2 = await call('GET', '/alerts?level=low');
    check('alert status persisted 已处置', a2.body.data.list.some(a => a.id === id && a.status === '已处置'));
    const a3 = await call('POST', `/alerts/${id}/actions`, { body: { action: 'boom' } });
    check('alert invalid action -> 400', a3.status === 400);
    const a4 = await call('POST', '/alerts/NOPE/actions', { body: { action: 'call' } });
    check('alert not found -> 404', a4.status === 404);
    const a5 = await call('POST', `/alerts/${id}/actions`, { body: { action: 'call', remark: 123 } });
    check('alert remark non-string -> 400', a5.status === 400);
  }

  console.log('[3] 服药管理');
  {
    const r = await call('GET', '/medications/plans');
    const d = r.body.data;
    check('plans: 4 plans + 3 drugs + adherence', r.status === 200 && d.plans.length === 4 && d.drugs.length === 3 && typeof d.adherence.rate === 'number');

    const r1 = await call('GET', '/medications/plans?date=2024-12-17');
    check('plans?date=2024-12-17', r1.status === 200 && r1.body.data.date === '2024-12-17' && r1.body.data.plans.length === 4);
    const r2 = await call('GET', '/medications/plans?date=2024-13-40');
    check('plans invalid date -> 400', r2.status === 400);

    const r3 = await call('POST', '/medications/M-1900/checkin');
    check('checkin M-1900 -> taken', r3.status === 200 && r3.body.data.status === 'taken' && !!r3.body.data.takenAt);
    const r4 = await call('POST', '/medications/M-1900/remind');
    check('remind M-1900 -> reminded', r4.status === 200 && r4.body.data.status === 'reminded');
    const r5 = await call('POST', '/medications/M-1200/duplicate-confirm', { body: { reason: 'smoke' } });
    check('duplicate-confirm -> confirmed', r5.status === 200 && r5.body.data.status === 'confirmed');

    const r6 = await call('GET', '/medications/plans');
    const m1900 = r6.body.data.plans.find(p => p.id === 'M-1900');
    check('chained: M-1900 taken & duplicateWarning cleared', m1900.status === 'taken' && r6.body.data.duplicateWarning === null);

    const r7 = await call('POST', '/medications/NOPE/checkin');
    check('checkin not found -> 404', r7.status === 404);
  }

  console.log('[4] 儿童关怀');
  {
    const r = await call('GET', '/children/C-01');
    const d = r.body.data;
    check('child C-01 profile', r.status === 200 && d.name === '小雨' && d.screening.length === 3 && d.interactions.length >= 4 && d.care.length === 3 && d.guardians.length === 2);

    const r1 = await call('POST', '/children/C-01/moods', { body: { mood: 'happy' } });
    check('mood happy -> text', r1.status === 200 && r1.body.data.mood === 'happy' && r1.body.data.moodText === '今日心情很好');
    const r2 = await call('GET', '/children/C-01');
    check('mood persisted', r2.body.data.mood === 'happy');
    const r3 = await call('POST', '/children/C-01/moods', { body: { mood: 'xyz' } });
    check('invalid mood -> 400', r3.status === 400);
    const r4 = await call('GET', '/children/C-01/interactions');
    check('interactions array', r4.status === 200 && Array.isArray(r4.body.data) && r4.body.data.length >= 4);
    const r5 = await call('GET', '/children/NOPE');
    check('child not found -> 404', r5.status === 404);
  }

  console.log('[5] 健康档案');
  {
    const r = await call('GET', '/records');
    check('records: 3 items', r.status === 200 && r.body.data.list.length === 3 && r.body.data.total === 3);
    const r1 = await call('GET', '/records?keyword=' + encodeURIComponent('李') + '&level=high');
    check('records keyword+level', r1.status === 200 && r1.body.data.list.length === 1 && r1.body.data.list[0].name === '李建国');
    const r2 = await call('GET', '/records?keyword=' + encodeURIComponent('慢病'));
    check('records keyword matches tags', r2.status === 200 && r2.body.data.list.length === 2);
    const r3 = await call('GET', '/records?level=middle');
    check('records invalid level -> 400', r3.status === 400);
    const r4 = await call('GET', '/records?page=2&pageSize=2');
    check('records pagination page=2', r4.status === 200 && r4.body.data.list.length === 1 && r4.body.data.total === 3 && r4.body.data.page === 2);
    const r5 = await call('GET', '/records/R-002');
    check('record R-002 detail', r5.status === 200 && r5.body.data.vitals.length === 4 && r5.body.data.vitals[0].state === 'danger' && r5.body.data.meds.length === 2);
    const r6 = await call('GET', '/records/NOPE');
    check('record not found -> 404', r6.status === 404);
  }

  console.log('[6] 统计看板');
  {
    const r7 = await call('GET', '/analytics/summary?range=7d');
    const r30 = await call('GET', '/analytics/summary?range=30d');
    check('analytics 7d shape', r7.status === 200 && r7.body.data.kpis.length === 4 && r7.body.data.trend.values.length === 7 && r7.body.data.risk.length === 4 && r7.body.data.risk.every(x => x.color));
    check('analytics 30d scales risk & trend', r30.status === 200 && r30.body.data.risk[0].count === Math.round(r7.body.data.risk[0].count * 4.2) && r30.body.data.trend.values.length === 4);
    const rb = await call('GET', '/analytics/summary?range=1y');
    check('analytics invalid range -> 400', rb.status === 400);
  }

  console.log('[7] 权限与审计');
  {
    const r = await call('GET', '/permissions/roles');
    check('roles: 4 roles + >=3 members', r.status === 200 && r.body.data.roles.length === 4 && r.body.data.members.length >= 3);
    const r1 = await call('GET', '/permissions/matrix');
    check('matrix: 6 rows + security', r1.status === 200 && r1.body.data.matrix.length === 6 && typeof r1.body.data.security.sessionMinutes === 'number');
    const r2 = await call('GET', '/permissions/audit-logs?page=1&pageSize=2');
    check('audit-logs pagination', r2.status === 200 && r2.body.data.list.length === 2 && r2.body.data.total >= 4);
    const r3 = await call('PUT', '/permissions/security', { body: { watermark: false } });
    check('security watermark=false', r3.status === 200 && r3.body.data.security.watermark === false);
    const r4 = await call('PUT', '/permissions/security', { body: { watermark: true } });
    check('security restore watermark=true', r4.status === 200 && r4.body.data.security.watermark === true);
    const r5 = await call('PUT', '/permissions/security', { body: {} });
    check('security empty body -> 400', r5.status === 400);
    const r6 = await call('PUT', '/permissions/security', { body: { sessionMinutes: 1 } });
    check('security sessionMinutes out of range -> 400', r6.status === 400);
    const r7 = await call('PUT', '/permissions/security', { body: { twoFactor: 'yes' } });
    check('security non-boolean -> 400', r7.status === 400);
  }

  console.log('[8] 一键求助');
  {
    const r = await call('POST', '/sos', { body: { contactId: 'village', scene: 'manual', source: 'app' } });
    check('sos -> ticket', r.status === 200 && /^SOS-\d+$/.test(r.body.data.ticket) && r.body.data.status === 'created');
    const r1 = await call('POST', '/sos', { body: { contactId: 'nobody' } });
    check('sos invalid contactId -> 400', r1.status === 400);
  }

  console.log('[9] 运营动作（原占位按钮）');
  {
    const r = await call('POST', '/reports/health-weekly');
    check('weekly report ticket', r.status === 200 && /^RPT-\d+$/.test(r.body.data.ticket) && r.body.data.status === 'queued');

    const r1 = await call('POST', '/followups', { body: { title: '入户随访', source: 'dashboard' } });
    check('followup dashboard', r1.status === 200 && /^FU-\d+$/.test(r1.body.data.id) && r1.body.data.message === '已创建随访任务，等待网格员接单');
    const r2 = await call('POST', '/followups', { body: { title: '建议转任务', desc: 'd', level: 'medium', source: 'analytics' } });
    check('followup analytics message', r2.status === 200 && r2.body.data.message === '已生成随访任务，可在预警页查看');
    const r3 = await call('POST', '/followups', { body: { level: 'critical' } });
    check('followup invalid level -> 400', r3.status === 400);
    const r4 = await call('POST', '/followups', { body: { title: 123 } });
    check('followup non-string title -> 400', r4.status === 400);

    const c1 = await call('POST', '/contacts/call', { body: { scene: 'doctor', target: '陈医生' } });
    check('call doctor', c1.status === 200 && c1.body.data.message === '正在呼叫签约医生 陈医生' && c1.body.data.status === 'calling');
    const c2 = await call('POST', '/contacts/call', { body: { scene: 'guardian', target: '女儿 李敏（同镇）', refId: 'R-001' } });
    check('call guardian', c2.status === 200 && c2.body.data.message.startsWith('正在呼叫 '));
    const c3 = await call('POST', '/contacts/call', { body: { scene: 'doctor' } });
    check('call missing target -> 400', c3.status === 400);
    const c4 = await call('POST', '/contacts/call', { body: { scene: 'alien', target: 'x' } });
    check('call invalid scene -> 400', c4.status === 400);

    const s1 = await call('GET', '/medications/settings');
    check('settings get booleans', s1.status === 200 && typeof s1.body.data.voice === 'boolean' && typeof s1.body.data.family === 'boolean' && typeof s1.body.data.stock === 'boolean');
    const s2 = await call('PUT', '/medications/settings', { body: { voice: false } });
    check('settings voice=false', s2.status === 200 && s2.body.data.voice === false && s2.body.data.message === '设置已保存');
    const s3 = await call('GET', '/medications/settings');
    check('settings persisted', s3.body.data.voice === false);
    const s4 = await call('PUT', '/medications/settings', { body: { voice: true } });
    check('settings restore voice=true', s4.status === 200 && s4.body.data.voice === true);
    const s5 = await call('PUT', '/medications/settings', { body: {} });
    check('settings empty body -> 400', s5.status === 400);
    const s6 = await call('PUT', '/medications/settings', { body: { voice: 'no' } });
    check('settings non-boolean -> 400', s6.status === 400);

    const a1 = await call('POST', '/records/R-001/access-requests');
    check('access request', a1.status === 200 && /^AR-\d+$/.test(a1.body.data.id) && a1.body.data.recordId === 'R-001');
    const a2 = await call('POST', '/records/NOPE/access-requests');
    check('access request unknown record -> 404', a2.status === 404);

    const i1 = await call('POST', '/permissions/invites', { body: { role: 'family' } });
    check('invite code + expiresAt', i1.status === 200 && /^INV-[A-Z0-9]{6}$/.test(i1.body.data.code) && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(i1.body.data.expiresAt));
    const i2 = await call('POST', '/permissions/invites', { body: { role: 'boss' } });
    check('invite invalid role -> 400', i2.status === 400);

    const e1 = await call('POST', '/permissions/audit-logs/export');
    check('audit export ticket', e1.status === 200 && /^AUD-\d+$/.test(e1.body.data.ticket) && e1.body.data.type === 'audit_logs');
  }

  console.log('[10] 错误处理与协议');
  {
    const r = await call('POST', '/followups', { raw: '{bad json' });
    check('invalid JSON -> 400 envelope', r.status === 400 && r.body.code === 400 && typeof r.body.message === 'string' && r.body.data === null);
    const r1 = await call('POST', '/followups', { raw: '[1,2,3]' });
    check('array body -> 400', r1.status === 400);
    const r2 = await call('GET', '/nope');
    check('unknown route -> 404 envelope', r2.status === 404 && r2.body.code === 404 && r2.body.data === null);
    const r3 = await call('OPTIONS', '/alerts');
    check('CORS preflight -> 204', r3.status === 204);
  }

  console.log(`\nRESULT: ${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log('FAILED: ' + failures.join(' | '));
    process.exitCode = 1;
  }
}

main().catch(err => {
  console.error('smoke crashed:', err);
  process.exit(2);
});
