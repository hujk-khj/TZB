-- 乡邻守护 · 数据库初始化脚本（MySQL 8.0）
-- 与 frontend/API.md 约定及 common/mock.js 种子数据一一对应

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS tzb_care DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE tzb_care;

-- ============ 总览 ============
CREATE TABLE IF NOT EXISTS dashboard_stats (
  `key`       VARCHAR(32)  PRIMARY KEY,
  label       VARCHAR(64)  NOT NULL,
  value       VARCHAR(32)  NOT NULL,
  unit        VARCHAR(16)  NOT NULL DEFAULT '',
  foot        VARCHAR(128) NOT NULL DEFAULT '',
  color       VARCHAR(16)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS crowd_groups (
  `key`       VARCHAR(32)  PRIMARY KEY,
  label       VARCHAR(64)  NOT NULL,
  count       INT          NOT NULL DEFAULT 0,
  total       INT          NOT NULL DEFAULT 0,
  note        VARCHAR(128) NOT NULL DEFAULT '',
  color       VARCHAR(16)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS trend_series (
  metric      VARCHAR(16)  PRIMARY KEY,
  label       VARCHAR(32)  NOT NULL,
  unit        VARCHAR(16)  NOT NULL DEFAULT '',
  color       VARCHAR(16)  NOT NULL DEFAULT '',
  `values`    JSON         NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS risk_distribution (
  level       VARCHAR(16)  PRIMARY KEY,
  label       VARCHAR(16)  NOT NULL,
  `count`     INT          NOT NULL DEFAULT 0,
  percent     INT          NOT NULL DEFAULT 0,
  color       VARCHAR(16)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- ============ 预警 ============
CREATE TABLE IF NOT EXISTS alert_rules (
  level       VARCHAR(16)  PRIMARY KEY,
  label       VARCHAR(16)  NOT NULL,
  `desc`      VARCHAR(128) NOT NULL DEFAULT '',
  channel     VARCHAR(128) NOT NULL DEFAULT '',
  color       VARCHAR(16)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS alerts (
  id          VARCHAR(32)  PRIMARY KEY,
  level       VARCHAR(16)  NOT NULL,
  person      VARCHAR(32)  NOT NULL,
  meta        VARCHAR(64)  NOT NULL DEFAULT '',
  title       VARCHAR(128) NOT NULL,
  `time`      VARCHAR(16)  NOT NULL DEFAULT '',
  `desc`      TEXT         NOT NULL,
  evidence    JSON         NOT NULL,
  steps       JSON         NOT NULL,
  actions     JSON         NOT NULL,
  status      VARCHAR(16)  NOT NULL DEFAULT '待处置',
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_alerts_level (level)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS alert_actions (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  alert_id    VARCHAR(32)  NOT NULL,
  action      VARCHAR(16)  NOT NULL,
  remark      VARCHAR(255) NOT NULL DEFAULT '',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_alert_actions_alert (alert_id)
) ENGINE=InnoDB;

-- ============ 服药 ============
CREATE TABLE IF NOT EXISTS medication_plans (
  id              VARCHAR(32)  PRIMARY KEY,
  plan_date       DATE         NOT NULL,
  `time`          VARCHAR(8)   NOT NULL,
  drug            VARCHAR(64)  NOT NULL,
  dose            VARCHAR(32)  NOT NULL,
  person          VARCHAR(32)  NOT NULL,
  `desc`          VARCHAR(128) NOT NULL DEFAULT '',
  status          VARCHAR(16)  NOT NULL DEFAULT 'pending',
  taken_at        VARCHAR(8)   NULL,
  overdue         VARCHAR(64)  NULL,
  duplicate_gap   VARCHAR(64)  NULL,
  sort_order      INT          NOT NULL DEFAULT 0,
  KEY idx_plans_date (plan_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS drug_stocks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(64)  NOT NULL,
  spec        VARCHAR(64)  NOT NULL,
  person      VARCHAR(32)  NOT NULL,
  remain      INT          NOT NULL DEFAULT 0,
  days        INT          NOT NULL DEFAULT 0,
  state       VARCHAR(8)   NOT NULL DEFAULT 'ok',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS medication_events (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  plan_id     VARCHAR(32)  NOT NULL,
  event_type  VARCHAR(32)  NOT NULL,
  payload     JSON         NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_med_events_plan (plan_id)
) ENGINE=InnoDB;

-- ============ 儿童关怀 ============
CREATE TABLE IF NOT EXISTS children (
  id                VARCHAR(16)  PRIMARY KEY,
  name              VARCHAR(32)  NOT NULL,
  meta              VARCHAR(64)  NOT NULL DEFAULT '',
  guardians         JSON         NOT NULL,
  mood              VARCHAR(16)  NOT NULL DEFAULT 'calm',
  mood_text         VARCHAR(32)  NOT NULL DEFAULT '',
  mood_updated_at   VARCHAR(32)  NOT NULL DEFAULT ''
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS child_screening (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  child_id    VARCHAR(16)  NOT NULL,
  `key`       VARCHAR(16)  NOT NULL,
  label       VARCHAR(32)  NOT NULL,
  value       INT          NOT NULL DEFAULT 0,
  note        VARCHAR(64)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_screening_child (child_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS child_interactions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  child_id    VARCHAR(16)  NOT NULL,
  `time`      VARCHAR(32)  NOT NULL,
  title       VARCHAR(64)  NOT NULL,
  `desc`      VARCHAR(128) NOT NULL DEFAULT '',
  state       VARCHAR(8)   NOT NULL DEFAULT 'ok',
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_interactions_child (child_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS child_care (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  child_id    VARCHAR(16)  NOT NULL,
  title       VARCHAR(64)  NOT NULL,
  `desc`      VARCHAR(128) NOT NULL DEFAULT '',
  done        TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_care_child (child_id)
) ENGINE=InnoDB;

-- ============ 健康档案 ============
CREATE TABLE IF NOT EXISTS health_records (
  id          VARCHAR(16)  PRIMARY KEY,
  name        VARCHAR(32)  NOT NULL,
  meta        VARCHAR(64)  NOT NULL DEFAULT '',
  tags        JSON         NOT NULL,
  level       VARCHAR(16)  NOT NULL,
  phone       VARCHAR(32)  NOT NULL DEFAULT '',
  address     VARCHAR(128) NOT NULL DEFAULT '',
  guardian    VARCHAR(64)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_records_level (level)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS record_vitals (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  record_id   VARCHAR(16)  NOT NULL,
  label       VARCHAR(32)  NOT NULL,
  value       VARCHAR(32)  NOT NULL,
  unit        VARCHAR(16)  NOT NULL DEFAULT '',
  state       VARCHAR(8)   NOT NULL DEFAULT 'ok',
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_vitals_record (record_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS record_meds (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  record_id   VARCHAR(16)  NOT NULL,
  content     VARCHAR(128) NOT NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_meds_record (record_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS record_history (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  record_id   VARCHAR(16)  NOT NULL,
  `date`      VARCHAR(16)  NOT NULL,
  title       VARCHAR(64)  NOT NULL,
  `desc`      VARCHAR(128) NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0,
  KEY idx_history_record (record_id)
) ENGINE=InnoDB;

-- ============ 统计看板（基线配置） ============
CREATE TABLE IF NOT EXISTS analytics_config (
  id           TINYINT  PRIMARY KEY,
  kpis         JSON     NOT NULL,
  moods        JSON     NOT NULL,
  services     JSON     NOT NULL,
  suggestions  JSON     NOT NULL,
  trend_7d     JSON     NOT NULL,
  trend_4w     JSON     NOT NULL
) ENGINE=InnoDB;

-- ============ 权限与审计 ============
CREATE TABLE IF NOT EXISTS roles (
  id          VARCHAR(16)  PRIMARY KEY,
  name        VARCHAR(32)  NOT NULL,
  `count`     INT          NOT NULL DEFAULT 0,
  `desc`      VARCHAR(128) NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS members (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(32)  NOT NULL,
  role        VARCHAR(32)  NOT NULL,
  scope       VARCHAR(64)  NOT NULL DEFAULT '',
  phone       VARCHAR(32)  NOT NULL DEFAULT '',
  state       VARCHAR(16)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS permission_matrix (
  module      VARCHAR(32)  PRIMARY KEY,
  admin_p     VARCHAR(8)   NOT NULL,
  doctor_p    VARCHAR(8)   NOT NULL,
  grid_p      VARCHAR(8)   NOT NULL,
  family_p    VARCHAR(8)   NOT NULL,
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS security_policy (
  id               TINYINT     PRIMARY KEY,
  two_factor       TINYINT(1)  NOT NULL DEFAULT 1,
  session_minutes  INT         NOT NULL DEFAULT 30,
  watermark        TINYINT(1)  NOT NULL DEFAULT 1,
  mask_phone       TINYINT(1)  NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  `time`      VARCHAR(32)  NOT NULL,
  name        VARCHAR(32)  NOT NULL,
  action      VARCHAR(64)  NOT NULL,
  target      VARCHAR(64)  NOT NULL DEFAULT '',
  sort_order  INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- ============ 一键求助 ============
CREATE TABLE IF NOT EXISTS sos_tickets (
  ticket      VARCHAR(32)  PRIMARY KEY,
  contact_id  VARCHAR(16)  NOT NULL,
  scene       VARCHAR(16)  NOT NULL DEFAULT 'manual',
  source      VARCHAR(16)  NOT NULL DEFAULT 'app',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============ 运营动作（v1.1：原前端占位按钮对应的持久化） ============
CREATE TABLE IF NOT EXISTS export_tasks (
  ticket      VARCHAR(32)  PRIMARY KEY,
  type        VARCHAR(32)  NOT NULL,
  status      VARCHAR(16)  NOT NULL DEFAULT 'queued',
  payload     JSON         NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS followup_tasks (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(32)  NOT NULL,
  title       VARCHAR(128) NOT NULL,
  `desc`      VARCHAR(255) NOT NULL DEFAULT '',
  level       VARCHAR(16)  NOT NULL DEFAULT '',
  source      VARCHAR(32)  NOT NULL DEFAULT '',
  status      VARCHAR(16)  NOT NULL DEFAULT 'pending',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_followups_code (code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS call_logs (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(32)  NOT NULL,
  scene       VARCHAR(16)  NOT NULL,
  target      VARCHAR(64)  NOT NULL,
  ref_id      VARCHAR(32)  NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_calls_code (code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS medication_settings (
  id          TINYINT     PRIMARY KEY,
  voice       TINYINT(1)  NOT NULL DEFAULT 1,
  family      TINYINT(1)  NOT NULL DEFAULT 1,
  stock       TINYINT(1)  NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS record_access_requests (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(32)  NOT NULL,
  record_id   VARCHAR(16)  NOT NULL,
  status      VARCHAR(16)  NOT NULL DEFAULT 'pending',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_access_record (record_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS invites (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(32)  NOT NULL,
  role        VARCHAR(16)  NOT NULL DEFAULT 'family',
  expires_at  DATETIME     NOT NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_invites_code (code)
) ENGINE=InnoDB;

-- =====================================================================
-- 种子数据（源自 frontend/common/mock.js）
-- =====================================================================
DELETE FROM dashboard_stats;
INSERT INTO dashboard_stats (`key`, label, value, unit, foot, color, sort_order) VALUES
('people',   '在册守护对象', '128', '人',   '独居老人 62 · 留守儿童 41 · 慢病 25', '#0f9d8a', 1),
('devices',  '在线终端',     '116', '台',   '在线率 90.6% · 3 台待巡检',           '#3b82f6', 2),
('alerts',   '今日预警',     '7',   '条',   '高危 1 · 中危 2 · 低危 4',            '#e0484d', 3),
('response', '平均响应时长', '2.4', '分钟', '较上周下降 18% · 目标 ≤3 分钟',       '#e0951c', 4);

DELETE FROM crowd_groups;
INSERT INTO crowd_groups (`key`, label, count, total, note, color, sort_order) VALUES
('elder',   '独居 / 空巢老人', 62, 128, '重点监测跌倒与用药', '#0f9d8a', 1),
('child',   '留守儿童',        41, 128, '关注情绪与就学状态', '#3b82f6', 2),
('chronic', '慢病人群',        25, 128, '血压 / 血糖定期随访', '#e0951c', 3);

DELETE FROM trend_series;
INSERT INTO trend_series (metric, label, unit, `values`, color) VALUES
('health',     '健康指数',     '分', '[86, 88, 84, 90, 91, 89, 93]', '#0f9d8a'),
('medication', '服药依从率',   '%',  '[88, 91, 86, 94, 92, 90, 95]', '#3b82f6'),
('active',     '活跃守护人次', '次', '[42, 55, 48, 63, 58, 70, 66]', '#e0951c');

DELETE FROM risk_distribution;
INSERT INTO risk_distribution (level, label, `count`, percent, color, sort_order) VALUES
('high',   '高危', 4,  3,  '#e0484d', 1),
('medium', '中危', 16, 13, '#e0951c', 2),
('low',    '低危', 38, 30, '#3b82f6', 3),
('normal', '平稳', 70, 54, '#17a673', 4);

DELETE FROM alert_rules;
INSERT INTO alert_rules (level, label, `desc`, channel, color, sort_order) VALUES
('high',   '高危', '跌倒、呼吸异常、SOS 触发',     '电话 + 短信 + 家属端 + 村委大屏', '#e0484d', 1),
('medium', '中危', '体征持续超标、用药连续漏服',   '短信 + 家属端 + 网格员派单',      '#e0951c', 2),
('low',    '低危', '情绪波动、活动量下降',         '家属端提醒 + 每周汇总',           '#3b82f6', 3);

DELETE FROM alerts;
INSERT INTO alerts (id, level, person, meta, title, `time`, `desc`, evidence, steps, actions, status, sort_order) VALUES
('AL-20241217-01', 'high', '李建国', '82 岁 · 独居 · 3 号院', '疑似跌倒并长时间静止', '12:41',
 '姿态传感器检测到突然下坠，随后 4 分钟无位移，语音呼叫无应答。',
 '["加速度突变 3.2g", "姿态角骤变 78°", "静止 4 分 12 秒", "语音无响应"]',
 '[{"name": "AI 识别", "state": "done"}, {"name": "分级判定", "state": "done"}, {"name": "家属通知", "state": "doing"}, {"name": "网格员上门", "state": "todo"}]',
 '[{"key": "call", "text": "一键呼叫", "style": "primary"}, {"key": "dispatch", "text": "派单上门", "style": "ghost"}, {"key": "resolve", "text": "标记已处置", "style": "ghost"}]',
 '待处置', 1),
('AL-20241217-02', 'medium', '王秀兰', '76 岁 · 高血压 · 7 号院', '血压连续 3 次高于阈值', '15:08',
 '今日 08:10、12:30、15:05 三次收缩压均超过 160mmHg，建议随访。',
 '["收缩压 162 / 158 / 165", "舒张压偏高", "近 3 日用药不规律"]',
 '[{"name": "AI 识别", "state": "done"}, {"name": "分级判定", "state": "done"}, {"name": "家属通知", "state": "done"}, {"name": "网格员上门", "state": "doing"}]',
 '[{"key": "call", "text": "一键呼叫", "style": "primary"}, {"key": "dispatch", "text": "派单上门", "style": "ghost"}, {"key": "resolve", "text": "标记已处置", "style": "ghost"}]',
 '跟进中', 2),
('AL-20241217-03', 'low', '小雨', '9 岁 · 留守儿童 · 5 号院', '连续两天情绪低落', '18:26',
 '语音情绪识别为“低落”，互动时长明显下降，建议安排关怀老师连线。',
 '["情绪标签：低落", "互动时长 -42%", "未参加课后活动"]',
 '[{"name": "AI 识别", "state": "done"}, {"name": "分级判定", "state": "done"}, {"name": "家属通知", "state": "doing"}, {"name": "网格员上门", "state": "todo"}]',
 '[{"key": "call", "text": "安排连线", "style": "primary"}, {"key": "dispatch", "text": "派单关怀", "style": "ghost"}, {"key": "resolve", "text": "标记已处置", "style": "ghost"}]',
 '待处置', 3);

DELETE FROM medication_plans;
INSERT INTO medication_plans (id, plan_date, `time`, drug, dose, person, `desc`, status, taken_at, overdue, duplicate_gap, sort_order) VALUES
('M-0800', '2024-12-17', '08:00', '缬沙坦胶囊',     '80mg', '王秀兰', '每日 1 次 · 晨服', 'taken',   '08:03', NULL, NULL, 1),
('M-1200', '2024-12-17', '12:00', '二甲双胍片',     '0.5g', '李建国', '每日 2 次 · 随餐', 'overdue', NULL,    '超时 12 分钟', '距上次服药仅 2 小时 40 分', 2),
('M-1900', '2024-12-17', '19:00', '阿司匹林肠溶片', '100mg', '王秀兰', '每日 1 次 · 睡前', 'pending', NULL, NULL, NULL, 3),
('M-2100', '2024-12-17', '21:00', '碳酸钙 D3 片',   '1 片',  '张桂英', '每日 1 次 · 睡前', 'pending', NULL, NULL, NULL, 4);

DELETE FROM drug_stocks;
INSERT INTO drug_stocks (name, spec, person, remain, days, state, sort_order) VALUES
('缬沙坦胶囊',     '80mg × 28 粒', '王秀兰', 18, 18, 'ok',   1),
('二甲双胍片',     '0.5g × 48 片', '李建国', 6,  3,  'warn', 2),
('阿司匹林肠溶片', '100mg × 30 片', '王秀兰', 24, 24, 'ok',   3);

DELETE FROM children;
INSERT INTO children (id, name, meta, guardians, mood, mood_text, mood_updated_at) VALUES
('C-01', '小雨', '9 岁 · 三年级 · 奶奶照护', '["奶奶 张桂英", "父亲 李强（外出务工）"]', 'calm', '今日情绪平稳', '18:20 更新');

DELETE FROM child_screening;
INSERT INTO child_screening (child_id, `key`, label, value, note, sort_order) VALUES
('C-01', 'emotion', '情绪状态', 82, '近 7 天稳定', 1),
('C-01', 'sleep',   '睡眠质量', 76, '入睡偏晚 1 次', 2),
('C-01', 'social',  '社交互动', 68, '本周下降 6%', 3);

DELETE FROM child_interactions;
INSERT INTO child_interactions (child_id, `time`, title, `desc`, state, sort_order) VALUES
('C-01', '今天 18:20', '与奶奶视频通话', '通话 8 分钟，情绪积极', 'ok', 1),
('C-01', '今天 16:40', 'AI 语音陪伴',    '聊了学校运动会，笑声 12 次', 'ok', 2),
('C-01', '昨天 20:10', '心理老师连线',   '老师反馈课堂参与度提升', 'ok', 3),
('C-01', '12-15 19:30', '情绪波动提醒',  '识别到低落情绪，已由奶奶安抚', 'warn', 4);

DELETE FROM child_care;
INSERT INTO child_care (child_id, title, `desc`, done, sort_order) VALUES
('C-01', '每周一次心理老师连线', '周三 16:00 · 已连续 5 周', 1, 1),
('C-01', '每月一次家访',         '本月 12-20 前完成',        0, 2),
('C-01', '生日关怀提醒',         '3 月 6 日 · 提前 3 天通知家属', 1, 3);

DELETE FROM health_records;
INSERT INTO health_records (id, name, meta, tags, level, phone, address, guardian, sort_order) VALUES
('R-001', '李建国', '82 岁 · 男 · 独居', '["高危", "独居老人", "慢病"]', 'high',   '138****6721', '青山村 3 号院 12 号', '女儿 李敏（同镇）', 1),
('R-002', '王秀兰', '76 岁 · 女 · 高血压', '["中危", "慢病"]', 'medium', '139****3308', '青山村 7 号院 2 号',  '儿子 王强（县城）', 2),
('R-003', '小雨',   '9 岁 · 女 · 留守儿童', '["儿童", "情绪关注"]', 'low', '137****9012', '青山村 5 号院 8 号', '奶奶 张桂英', 3);

DELETE FROM record_vitals;
INSERT INTO record_vitals (record_id, label, value, unit, state, sort_order) VALUES
('R-001', '血压', '152/94', 'mmHg',     'warn',   1),
('R-001', '心率', '78',     'bpm',      'ok',     2),
('R-001', '血氧', '96',     '%',        'ok',     3),
('R-001', '血糖', '7.8',    'mmol/L',   'warn',   4),
('R-002', '血压', '165/98', 'mmHg',     'danger', 1),
('R-002', '心率', '84',     'bpm',      'ok',     2),
('R-002', '血氧', '97',     '%',        'ok',     3),
('R-002', '血糖', '6.4',    'mmol/L',   'ok',     4),
('R-003', '体温', '36.6',   '℃',        'ok',     1),
('R-003', '心率', '92',     'bpm',      'ok',     2),
('R-003', '睡眠', '8.2',    '小时',     'ok',     3),
('R-003', '情绪', '平稳',   '',         'warn',   4);

DELETE FROM record_meds;
INSERT INTO record_meds (record_id, content, sort_order) VALUES
('R-001', '缬沙坦胶囊 80mg · 每日 1 次', 1),
('R-001', '二甲双胍片 0.5g · 每日 2 次', 2),
('R-002', '缬沙坦胶囊 80mg · 每日 1 次', 1),
('R-002', '阿司匹林肠溶片 100mg · 每日 1 次', 2),
('R-003', '暂无长期用药', 1);

DELETE FROM record_history;
INSERT INTO record_history (record_id, `date`, title, `desc`, sort_order) VALUES
('R-001', '12-16', '血压偏高随访',  '网格员上门，调整服药时间', 1),
('R-001', '12-11', '跌倒预警演练',  '终端灵敏度校准完成', 2),
('R-001', '11-28', '年度体检',      '血糖偏高，建议复查', 3),
('R-002', '12-17', '血压预警',      '连续 3 次超标，已派单随访', 1),
('R-002', '12-05', '用药计划调整',  '改为晨服，减少夜间起床', 2),
('R-003', '12-17', '情绪记录',      '奶奶记录：今天情绪平稳', 1),
('R-003', '12-15', '关怀连线',      '心理老师线上陪伴 30 分钟', 2);

DELETE FROM analytics_config;
INSERT INTO analytics_config (id, kpis, moods, services, suggestions, trend_7d, trend_4w) VALUES
(1,
 '[{"label": "守护覆盖率", "value": "96.8", "unit": "%", "foot": "较上周期 +2.1%"}, {"label": "预警处置率", "value": "98.2", "unit": "%", "foot": "平均响应 2.4 分钟"}, {"label": "服药依从率", "value": "92.0", "unit": "%", "foot": "漏服主要集中在午间"}, {"label": "家属活跃度", "value": "87.5", "unit": "%", "foot": "周活跃家属 112 人"}]',
 '[{"label": "平稳", "value": 54, "color": "#17a673"}, {"label": "开心", "value": 26, "color": "#0f9d8a"}, {"label": "低落", "value": 12, "color": "#e0951c"}, {"label": "焦虑", "value": 8, "color": "#e0484d"}]',
 '[{"label": "上门探视", "count": 86, "percent": 100}, {"label": "电话随访", "count": 132, "percent": 76}, {"label": "线上问诊", "count": 48, "percent": 42}, {"label": "心理陪伴", "count": 36, "percent": 32}]',
 '[{"title": "午间用药提醒前移 30 分钟", "desc": "近 7 天 12:00 时段漏服占全部漏服的 61%", "level": "medium"}, {"title": "为王秀兰增加血压复测频次", "desc": "连续 3 次收缩压超过 160mmHg，建议每日 2 次", "level": "high"}, {"title": "扩充留守儿童心理陪伴时段", "desc": "18:00-20:00 为情绪波动高发时段，建议增加连线", "level": "low"}]',
 '{"labels": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"], "values": [62, 68, 64, 74, 78, 84, 80]}',
 '{"labels": ["第 1 周", "第 2 周", "第 3 周", "第 4 周"], "values": [68, 74, 79, 83]}'
);

DELETE FROM roles;
INSERT INTO roles (id, name, `count`, `desc`, sort_order) VALUES
('admin',  '村委管理员', 2,  '全部数据 · 成员管理 · 预警派单',      1),
('doctor', '签约医生',   4,  '健康档案 · 随访记录 · 用药调整',      2),
('grid',   '网格员',     9,  '辖区对象 · 预警处置 · 上门记录',      3),
('family', '家属',       86, '仅本人亲属 · 看板与提醒',             4);

DELETE FROM members;
INSERT INTO members (name, role, scope, phone, state, sort_order) VALUES
('王海',     '村委管理员', '全村 128 人',   '138****2210', '在线',     1),
('陈医生',   '签约医生',   '慢病 25 人',    '139****7745', '在线',     2),
('刘网格员', '网格员',     '3 号 / 7 号院', '137****8890', '2 小时前', 3);

DELETE FROM permission_matrix;
INSERT INTO permission_matrix (module, admin_p, doctor_p, grid_p, family_p, sort_order) VALUES
('健康档案', '读写', '读写', '只读', '本人', 1),
('预警处置', '读写', '只读', '读写', '只读', 2),
('服药计划', '读写', '读写', '只读', '只读', 3),
('儿童关怀', '读写', '只读', '读写', '本人', 4),
('统计看板', '读写', '只读', '只读', '只读', 5),
('权限管理', '读写', '无',   '无',   '无',   6);

DELETE FROM security_policy;
INSERT INTO security_policy (id, two_factor, session_minutes, watermark, mask_phone) VALUES
(1, 1, 30, 1, 1);

DELETE FROM audit_logs;
INSERT INTO audit_logs (`time`, name, action, target, sort_order) VALUES
('今天 19:42', '王海',     '导出健康周报',   '全村 128 人',    1),
('今天 18:05', '陈医生',   '查看健康档案',   '李建国',         2),
('今天 16:31', '刘网格员', '处置高危预警',   'AL-20241217-01', 3),
('昨天 21:10', '李敏',     '查看家属看板',   '李建国',         4);

DELETE FROM medication_settings;
INSERT INTO medication_settings (id, voice, family, stock) VALUES (1, 1, 1, 1);
