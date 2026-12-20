# 乡邻守护 · 后端（基础版）

Node.js 22 + Express + MySQL 8，全部接口与 `frontend/API.md` 对齐，数据来自 `db/init.sql`（由 `frontend/common/mock.js` 迁移）。

## 启动（Docker）

前置：Docker Desktop 已启动（托盘图标为 Running）。

```bash
cd backend
docker compose up -d --build
```

| 容器 | 宿主机地址 | 说明 |
| --- | --- | --- |
| tzb-api | http://localhost:8080/api | 后端接口，统一前缀 `/api` |
| tzb-mysql | localhost:3307 | MySQL 8.0，库 `tzb_care`，账号 `tzb / tzb123456`（root：`root123456`） |

宿主机 3306 被本机 MySQL 占用，所以容器 MySQL 映射到 **3307**；用 Navicat 连接时主机填 `127.0.0.1`、端口 `3307`。

首次启动时 `db/init.sql` 会自动执行（只在数据卷为空时执行一次）。改了初始化脚本想重来：

```bash
docker compose down -v
docker compose up -d --build
```

查看日志 / 停止：

```bash
docker compose logs -f api
docker compose down          # 停止并删除容器，保留数据
```

## 接口清单（业务接口 28 个 + 健康检查，全部可用）

| 模块 | 方法 | 路径 |
| --- | --- | --- |
| 健康检查 | GET | `/api/health` |
| 总览 | GET | `/api/dashboard/overview` · `/api/dashboard/trend?metric=&days=` · `/api/dashboard/risk-distribution` |
| 预警 | GET | `/api/alerts?level=` |
| 预警 | POST | `/api/alerts/{id}/actions` |
| 服药 | GET | `/api/medications/plans?date=` |
| 服药 | POST | `/api/medications/{id}/checkin` · `/remind` · `/duplicate-confirm` |
| 关怀 | GET | `/api/children/{id}` · `/api/children/{id}/interactions` |
| 关怀 | POST | `/api/children/{id}/moods` |
| 档案 | GET | `/api/records?keyword=&level=` · `/api/records/{id}` |
| 看板 | GET | `/api/analytics/summary?range=7d|30d|90d` |
| 权限 | GET | `/api/permissions/roles` · `/matrix` · `/audit-logs` |
| 求助 | POST | `/api/sos` |
| 运营 | POST | `/api/reports/health-weekly` · `/api/followups` · `/api/contacts/call` |
| 服药 | GET/PUT | `/api/medications/settings` |
| 档案 | POST | `/api/records/{id}/access-requests` |
| 权限 | POST/PUT | `/api/permissions/invites` · `/api/permissions/security` · `/api/permissions/audit-logs/export` |

统一返回 `{ code: 0, message: "ok", data: {...} }`；业务错误返回对应 HTTP 状态码（400/404/413/500）+ `{ code, message, data: null }`。

## 接口治理（v1.2）

- **入参校验**：枚举（`metric` / `level` / `range` / `scene` / `role` / `mood` / `action` 等）、日期（`date` 须为有效的 `YYYY-MM-DD`）、整数（`days` 1-90、`page`、`pageSize` 1-100、`sessionMinutes` 5-480）、字符串类型与长度统一校验，非法返回 `400` + 可直接展示的中文 `message`。
- **可选分页**：`GET /alerts`、`GET /records`、`GET /permissions/audit-logs` 传 `page` / `pageSize` 时返回 `{ list, total, page, pageSize }`；不传则保持原样返回全量 + `total`。
- **请求体校验**：必须是 JSON 对象；非法 JSON 返回 `400`，超过 1MB 返回 `413`。
- **部分更新保护**：`PUT /medications/settings`、`PUT /permissions/security` 至少提供一个合法字段，字段类型不符直接 `400`，不会静默忽略。
- **可观测**：每个请求输出 `[api] METHOD URL STATUS 耗时ms`；支持 SIGTERM/SIGINT 优雅退出并释放连接池。
- 详细规则见 `frontend/API.md` 第七章。

## 自动化测试

零依赖冒烟脚本（Node 22 自带 `fetch`），覆盖全部 29 个端点（28 业务 + 健康检查）的成功路径、状态流转、分页、校验与错误码，共 **76 条断言**：

```bash
cd backend
npm test          # 等价于 node test/smoke.mjs；可用 API_BASE 指向其他地址
```

> 测试会写入数据库（测试数据）。建议在干净种子上运行；跑完想恢复初始数据：
> `docker compose down -v && docker compose up -d`

## 前端联调

改 `frontend/common/api.js`：

```js
useMock: false,
baseURL: 'http://localhost:8080/api'
```

## 与 API.md 的差异（按前端实际代码补齐）

`API.md` 说 `color`、`actions` 属纯展示字段可不返回，但前端页面实际在用它们：总览的指标色条 / 人群进度条 / 趋势柱色 / 风险分布色块、预警方块左边的色条、看板风险与情绪色点、以及**预警卡片上的三个处置按钮（`alert.actions`）**。所以本后端在对应接口里额外返回了 `color` 与 `actions`，否则联调时预警按钮和图表颜色会丢。

## 数据库表（31 张）

在 25 张业务表基础上，v1.1 新增 6 张运营动作表：`export_tasks`（周报 / 审计导出任务）、`followup_tasks`（随访任务）、`call_logs`（呼叫留痕）、`medication_settings`（服药提醒设置）、`record_access_requests`（档案查看申请）、`invites`（成员邀请）。

## 当前范围（基础版说明）

- **未做鉴权**：`API.md` 本身没有定义登录接口，这里暂不校验 `Authorization`，前端带不带 token 都能访问。
- 服药 `adherence` 按当日计划表实时计算（已服 / 总数），种子数据下为 1/4 = 25%，与 mock 里的 46/50 不同，属于真实计算口径。
- `duplicateWarning` 取自表中 `duplicate_gap` 字段，`POST duplicate-confirm` 后清除。
- 统计看板的 KPI / 情绪 / 服务 / 建议为 `analytics_config` 基线配置，`risk` 按区间系数（7d×1、30d×4.2、90d×12）对风险分布做缩放。
- 预警处置会写 `alert_actions` 并更新 `alerts.status`（resolve → 已处置，其余 → 跟进中），但不会改动 `steps`。
