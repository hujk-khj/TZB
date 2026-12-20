<template>
  <view class="page page-tab">
    <view class="page-head">
      <view class="page-title">今日守护概览</view>
      <view class="page-sub">{{ todayLabel }} · 数据同步于 {{ updatedAt }} · 覆盖 3 个自然村</view>
    </view>

    <view class="head-actions">
      <view class="btn btn-ghost" @tap="exportWeekly">导出健康周报</view>
      <view class="btn btn-primary" @tap="createFollowup">发起随访</view>
    </view>

    <!-- 核心指标 -->
    <view class="stat-grid">
      <view class="stat-card" v-for="item in stats" :key="item.key">
        <view class="stat-line" :style="{ backgroundColor: item.color }"></view>
        <view class="stat-label">{{ item.label }}</view>
        <view class="stat-value">
          {{ item.value }}<text class="stat-unit">{{ item.unit }}</text>
        </view>
        <view class="stat-foot">{{ item.foot }}</view>
      </view>
    </view>

    <!-- 健康趋势 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">健康趋势</view>
          <view class="card-sub">{{ currentSeries.label }} · 近 7 天均值 {{ average }}</view>
        </view>
        <text class="link" @tap="goAnalytics">详情<text class="chev">›</text></text>
      </view>

      <view class="seg-tabs mt20">
        <view
          class="seg"
          v-for="tab in trendTabs"
          :key="tab.key"
          :class="{ active: metric === tab.key }"
          @tap="switchMetric(tab.key)"
        >
          {{ tab.name }}
        </view>
      </view>

      <view class="chart">
        <view class="chart-col" v-for="(value, index) in currentSeries.values" :key="index">
          <view class="chart-bar" :style="{ height: barHeight(value), backgroundColor: currentSeries.color }"></view>
          <view class="chart-label">{{ weekDays[index] }}</view>
        </view>
      </view>
      <view class="card-note">数据来源：体征终端 + 语音 / 姿态采集 · 每 30 秒同步一次</view>
    </view>

    <!-- 风险分布 -->
    <view class="card">
      <view class="row-between">
        <view class="card-title">风险等级分布</view>
        <text class="tag tag-soft">AI 融合判定</text>
      </view>
      <view class="stack">
        <view class="stack-item" v-for="risk in risks" :key="risk.level" :style="{ width: risk.percent + '%', backgroundColor: risk.color }"></view>
      </view>
      <view class="legend">
        <view class="legend-row" v-for="risk in risks" :key="risk.level">
          <view class="dot" :style="{ backgroundColor: risk.color }"></view>
          <text class="legend-name">{{ risk.label }}</text>
          <text class="legend-value">{{ risk.count }} 人</text>
          <text class="legend-value">{{ risk.percent }}%</text>
        </view>
      </view>
      <view class="card-note">置信度阈值 0.75 · 高危对象每 5 分钟复判一次</view>
    </view>

    <!-- 实时预警 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">实时预警</view>
          <view class="card-sub">按风险等级自动分级推送</view>
        </view>
        <text class="link" @tap="goAlerts">全部<text class="chev">›</text></text>
      </view>

      <view
        class="alert-item"
        :class="'alert-' + item.level"
        v-for="item in alerts"
        :key="item.id"
        @tap="goAlerts"
      >
        <view class="flex1">
          <view class="alert-title">
            {{ item.person }} · {{ item.title }}
            <text class="tag ml8" :class="levelTag(item.level)">{{ levelText(item.level) }}</text>
          </view>
          <view class="alert-desc">{{ item.desc }}</view>
        </view>
        <text class="alert-time">{{ item.time }}</text>
      </view>
      <view class="empty" v-if="!alerts.length">暂无预警，一切平稳</view>
    </view>

    <!-- 服药提醒 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">服药提醒</view>
          <view class="card-sub">今日待服药计划 · 点击可直接打卡</view>
        </view>
        <text class="link" @tap="goMedicine">全部<text class="chev">›</text></text>
      </view>

      <view class="dose-row" v-for="plan in plans" :key="plan.id">
        <view class="dose-time">{{ plan.time }}</view>
        <view class="flex1">
          <view class="list-title">{{ plan.drug }} <text class="muted small">{{ plan.dose }}</text></view>
          <view class="list-sub">{{ plan.person }} · {{ plan.desc }}</view>
        </view>
        <text class="tag tag-ok" v-if="plan.status === 'taken'">已打卡</text>
        <view class="btn btn-primary btn-sm" v-else @tap="checkin(plan)">打卡</view>
      </view>
      <view class="empty" v-if="!plans.length">今日暂无服药计划</view>
    </view>

    <!-- 分人群关怀 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">分人群关怀</view>
          <view class="card-sub">按人群标签匹配不同守护策略</view>
        </view>
        <text class="link" @tap="goKids">关怀<text class="chev">›</text></text>
      </view>

      <view class="progress-row" v-for="group in crowd" :key="group.key">
        <view class="progress-head">
          <text class="progress-name">{{ group.label }}</text>
          <text class="progress-value">{{ group.count }} / {{ group.total }} 人</text>
        </view>
        <view class="progress">
          <view class="progress-inner" :style="{ width: percent(group.count, group.total) + '%', backgroundImage: 'linear-gradient(90deg, ' + group.color + '88, ' + group.color + ')' }"></view>
        </view>
        <view class="list-sub">{{ group.note }}</view>
      </view>
    </view>

    <!-- 二级入口 -->
    <view class="quick-grid">
      <view class="quick-card" @tap="goAnalytics">
        <view class="quick-icon">图</view>
        <view class="flex1">
          <view class="quick-title">统计看板</view>
          <view class="quick-sub">趋势 · 处置 · 建议</view>
        </view>
        <text class="chev">›</text>
      </view>
      <view class="quick-card" @tap="goPermissions">
        <view class="quick-icon quick-icon-blue">权</view>
        <view class="flex1">
          <view class="quick-title">权限管理</view>
          <view class="quick-sub">角色 · 审计</view>
        </view>
        <text class="chev">›</text>
      </view>
    </view>

    <sos-button />
  </view>
</template>

<script>
import api from '@/common/api.js'

export default {
  data() {
    return {
      updatedAt: '--:--',
      stats: [],
      crowd: [],
      risks: [],
      alerts: [],
      plans: [],
      metric: 'health',
      trendMap: {},
      weekDays: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      trendTabs: [
        { key: 'health', name: '健康指数' },
        { key: 'medication', name: '服药依从' },
        { key: 'active', name: '活跃守护' }
      ]
    }
  },
  computed: {
    todayLabel() {
      const now = new Date()
      return `${now.getMonth() + 1} 月 ${now.getDate()} 日`
    },
    currentSeries() {
      return this.trendMap[this.metric] || { label: '健康指数', unit: '分', color: '#0f9d8a', values: [] }
    },
    average() {
      const values = this.currentSeries.values
      if (!values.length) return '--'
      const sum = values.reduce((total, value) => total + value, 0)
      return Math.round(sum / values.length) + this.currentSeries.unit
    }
  },
  onLoad() {
    this.loadAll()
  },
  onPullDownRefresh() {
    this.loadAll().then(() => uni.stopPullDownRefresh())
  },
  methods: {
    loadAll() {
      return Promise.all([
        api.dashboard.overview(),
        api.dashboard.riskDistribution(),
        api.alert.list(),
        api.medication.plans(),
        api.dashboard.trend(this.metric, 7)
      ])
        .then(([overview, risks, alertRes, medication, trend]) => {
          this.stats = overview.stats || []
          this.crowd = overview.crowd || []
          this.updatedAt = overview.updatedAt || '--:--'
          this.risks = risks || []
          this.alerts = (alertRes.list || []).slice(0, 3)
          this.plans = (medication.plans || []).slice(0, 3)
          this.trendMap = { [trend.metric]: trend }
        })
        .catch(err => this.tip(err.message || '数据加载失败'))
    },
    switchMetric(key) {
      this.metric = key
      if (this.trendMap[key]) return
      api.dashboard
        .trend(key, 7)
        .then(trend => {
          this.trendMap = { ...this.trendMap, [trend.metric]: trend }
        })
        .catch(err => this.tip(err.message || '趋势加载失败'))
    },
    barHeight(value) {
      const values = this.currentSeries.values
      if (!values.length) return '0rpx'
      const max = Math.max.apply(null, values)
      const min = Math.min.apply(null, values)
      const span = Math.max(max - min, 1)
      const ratio = (value - min) / span
      return uni.upx2px(Math.round(70 + ratio * 170)) + 'px'
    },
    percent(count, total) {
      if (!total) return 0
      return Math.round((count / total) * 100)
    },
    levelText(level) {
      return { high: '高危', medium: '中危', low: '低危' }[level] || '提示'
    },
    levelTag(level) {
      return { high: 'tag-danger', medium: 'tag-warn', low: 'tag-info' }[level] || 'tag-soft'
    },
    tryDo(promise, fallbackMessage) {
      return promise
        .then(res => this.tip((res && res.message) || fallbackMessage))
        .catch(err => this.tip(err.message || '操作失败'))
    },
    exportWeekly() {
      this.tryDo(api.report.weekly(), '健康周报正在生成，稍后推送到家属端')
    },
    createFollowup() {
      this.tryDo(api.followup.create({ title: '入户随访', source: 'dashboard' }), '已创建随访任务，等待网格员接单')
    },
    checkin(plan) {
      api.medication
        .checkin(plan.id)
        .then(res => {
          plan.status = 'taken'
          plan.takenAt = res.takenAt
          this.tip('服药打卡已记录，并已同步家属')
        })
        .catch(err => this.tip(err.message || '打卡失败'))
    },
    tip(message) {
      uni.showToast({ title: message, icon: 'none', duration: 2000 })
    },
    goAlerts() {
      uni.switchTab({ url: '/pages/alerts/index' })
    },
    goMedicine() {
      uni.switchTab({ url: '/pages/medicine/index' })
    },
    goKids() {
      uni.switchTab({ url: '/pages/kids/index' })
    },
    goAnalytics() {
      uni.navigateTo({ url: '/pages/analytics/index' })
    },
    goPermissions() {
      uni.navigateTo({ url: '/pages/permissions/index' })
    }
  }
}
</script>

<style>
/* 总览页局部样式 */
.dose-row {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.dose-row:last-child {
  border-bottom: 0;
}

.dose-time {
  width: 96rpx;
  font-size: 28rpx;
  font-weight: 700;
  color: #0f2830;
}
</style>
