/**
 * 统一接口层（uni-app）
 *
 * 切换真实后端：把 CONFIG.useMock 改成 false，并把 CONFIG.baseURL 指向后端网关。
 * 所有接口返回 Promise，成功时 resolve 业务数据，失败时 reject Error(错误信息)。
 */
import MockService from './mock.js'

export const CONFIG = {
  // 后端网关地址（真机调试请改成内网 / 公网可访问地址）
  baseURL: 'http://localhost:8080/api',
  // true：使用内置 Mock 数据；false：走真实后端
  useMock: true,
  timeout: 10000,
  tokenKey: 'thb_token'
}

function getToken() {
  try {
    return uni.getStorageSync(CONFIG.tokenKey) || ''
  } catch (e) {
    return ''
  }
}

function setToken(token) {
  try {
    uni.setStorageSync(CONFIG.tokenKey, token || '')
  } catch (e) {
    // 忽略存储异常，不影响主流程
  }
}

function buildQuery(params) {
  if (!params) return ''
  const keys = Object.keys(params).filter(key => params[key] !== undefined && params[key] !== null && params[key] !== '')
  if (!keys.length) return ''
  return '?' + keys.map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join('&')
}

/**
 * @param {string} path 接口路径，例如 /dashboard/overview
 * @param {{method?:string, params?:object, data?:object}} options
 */
function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()

  // Mock 模式：与真实接口同构，便于后端联调时无缝切换
  if (CONFIG.useMock) {
    return MockService.request({ method, path, query: options.params || {}, data: options.data || {} })
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: CONFIG.baseURL + path + buildQuery(options.params),
      method,
      data: options.data || {},
      timeout: CONFIG.timeout,
      header: {
        'Content-Type': 'application/json',
        Authorization: getToken() ? `Bearer ${getToken()}` : ''
      },
      success: res => {
        if (res.statusCode === 401) {
          setToken('')
          reject(new Error('登录状态已失效，请重新登录'))
          return
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          // 优先透出后端返回的中文业务提示，而不是笼统的 HTTP 状态
          const message = res.data && typeof res.data === 'object' && res.data.message
          reject(new Error(message || `请求失败（HTTP ${res.statusCode}）`))
          return
        }
        const body = res.data
        // 兼容 { code, message, data } 与直接返回数据两种风格
        if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'code')) {
          if (body.code === 0 || body.code === 200) {
            resolve(body.data)
          } else {
            reject(new Error(body.message || '业务处理失败'))
          }
          return
        }
        resolve(body)
      },
      fail: err => {
        reject(new Error(err.errMsg || '网络异常，请稍后重试'))
      }
    })
  })
}

const api = {
  config: CONFIG,
  request,
  getToken,
  setToken,

  // 一、总览看板
  dashboard: {
    overview: () => request('/dashboard/overview'),
    trend: (metric = 'health', days = 7) => request('/dashboard/trend', { params: { metric, days } }),
    riskDistribution: () => request('/dashboard/risk-distribution')
  },

  // 二、AI 风险识别与分级预警
  alert: {
    list: (params = {}) => request('/alerts', { params }),
    act: (id, action, payload = {}) => request(`/alerts/${id}/actions`, { method: 'POST', data: { action, ...payload } })
  },

  // 三、服药管理
  medication: {
    plans: date => request('/medications/plans', { params: date ? { date } : {} }),
    checkin: id => request(`/medications/${id}/checkin`, { method: 'POST' }),
    remind: id => request(`/medications/${id}/remind`, { method: 'POST' }),
    confirmDuplicate: (id, reason = '') => request(`/medications/${id}/duplicate-confirm`, { method: 'POST', data: { reason } }),
    settings: () => request('/medications/settings'),
    saveSettings: payload => request('/medications/settings', { method: 'PUT', data: payload })
  },

  // 四、分人群关怀（留守儿童）
  child: {
    detail: id => request(`/children/${id}`),
    saveMood: (id, mood) => request(`/children/${id}/moods`, { method: 'POST', data: { mood } }),
    interactions: id => request(`/children/${id}/interactions`)
  },

  // 五、健康档案
  record: {
    list: (params = {}) => request('/records', { params }),
    detail: id => request(`/records/${id}`),
    accessRequest: id => request(`/records/${id}/access-requests`, { method: 'POST' })
  },

  // 六、统计与趋势看板
  analytics: {
    summary: range => request('/analytics/summary', { params: { range } })
  },

  // 七、权限与审计
  permission: {
    roles: () => request('/permissions/roles'),
    matrix: () => request('/permissions/matrix'),
    auditLogs: () => request('/permissions/audit-logs'),
    invite: payload => request('/permissions/invites', { method: 'POST', data: payload }),
    updateSecurity: payload => request('/permissions/security', { method: 'PUT', data: payload }),
    exportAudit: () => request('/permissions/audit-logs/export', { method: 'POST' })
  },

  // 八、一键求助
  sos: {
    trigger: payload => request('/sos', { method: 'POST', data: payload })
  },

  // 九、运营动作（周报 / 随访 / 呼叫）
  report: {
    weekly: () => request('/reports/health-weekly', { method: 'POST' })
  },
  followup: {
    create: payload => request('/followups', { method: 'POST', data: payload })
  },
  contact: {
    call: payload => request('/contacts/call', { method: 'POST', data: payload })
  }
}

export default api
