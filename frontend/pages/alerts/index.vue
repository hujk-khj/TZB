<template>
  <view class="page page-tab">
    <view class="page-head">
      <view class="page-title">风险预警</view>
      <view class="page-sub">AI 多模态识别 · 分级推送 · 全流程留痕</view>
    </view>

    <view class="chips">
      <view
        class="chip"
        v-for="item in filters"
        :key="item.key"
        :class="{ 'chip-active': filter === item.key }"
        @tap="filter = item.key"
      >
        {{ item.name }} {{ countOf(item.key) }}
      </view>
    </view>

    <!-- 预警卡片 -->
    <view
      class="alert-card"
      :class="'level-' + alert.level"
      v-for="alert in filteredAlerts"
      :key="alert.id"
    >
      <view class="row-between">
        <view class="row">
          <view class="avatar">{{ alert.person.substring(0, 1) }}</view>
          <view class="ml12">
            <view class="list-title">{{ alert.person }}</view>
            <view class="list-sub">{{ alert.meta }}</view>
          </view>
        </view>
        <text class="tag" :class="levelTag(alert.level)">{{ levelText(alert.level) }}</text>
      </view>

      <view class="alert-title mt16">
        {{ alert.title }}
        <text class="alert-time">{{ alert.time }}</text>
      </view>
      <view class="alert-desc">{{ alert.desc }}</view>

      <view class="evidence">
        <text class="evidence-item" v-for="item in alert.evidence" :key="item">{{ item }}</text>
      </view>

      <view class="steps">
        <text class="step" :class="'step-' + step.state" v-for="step in alert.steps" :key="step.name">{{ step.name }}</text>
      </view>

      <view class="card-actions">
        <view
          class="btn btn-sm"
          v-for="action in alert.actions"
          :key="action.key"
          :class="[action.style === 'primary' ? 'btn-primary' : 'btn-ghost', { 'btn-disabled': alert.busy }]"
          @tap="handle(alert, action)"
        >
          {{ action.text }}
        </view>
        <text class="status-text">{{ alert.status }}</text>
      </view>
    </view>

    <view class="empty" v-if="!filteredAlerts.length">当前筛选条件下暂无预警</view>

    <!-- 分级规则 -->
    <view class="card">
      <view class="card-title">分级规则与推送渠道</view>
      <view class="card-sub">规则由村委与签约医生共同维护，可随时调整阈值</view>
      <view class="rule-item" v-for="rule in rules" :key="rule.level">
        <view class="rule-line" :style="{ backgroundColor: rule.color }"></view>
        <view class="flex1">
          <view class="list-title">{{ rule.label }}</view>
          <view class="list-sub">{{ rule.desc }}</view>
          <view class="list-sub">推送：{{ rule.channel }}</view>
        </view>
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
      alerts: [],
      rules: [],
      filter: 'all',
      filters: [
        { key: 'all', name: '全部' },
        { key: 'high', name: '高危' },
        { key: 'medium', name: '中危' },
        { key: 'low', name: '低危' }
      ]
    }
  },
  computed: {
    filteredAlerts() {
      if (this.filter === 'all') return this.alerts
      return this.alerts.filter(item => item.level === this.filter)
    }
  },
  onLoad() {
    this.loadData()
  },
  onPullDownRefresh() {
    this.loadData().then(() => uni.stopPullDownRefresh())
  },
  methods: {
    loadData() {
      return api.alert
        .list()
        .then(res => {
          this.alerts = (res.list || []).map(item => ({ ...item, busy: false }))
          this.rules = res.rules || []
        })
        .catch(err => this.tip(err.message || '预警加载失败'))
    },
    countOf(key) {
      if (key === 'all') return this.alerts.length
      return this.alerts.filter(item => item.level === key).length
    },
    levelText(level) {
      return { high: '高危', medium: '中危', low: '低危' }[level] || '提示'
    },
    levelTag(level) {
      return { high: 'tag-danger', medium: 'tag-warn', low: 'tag-info' }[level] || 'tag-soft'
    },
    handle(alert, action) {
      if (alert.busy) return
      alert.busy = true
      api.alert
        .act(alert.id, action.key)
        .then(res => {
          if (action.key === 'resolve') {
            alert.status = '已处置'
            alert.steps = alert.steps.map(step => ({ ...step, state: 'done' }))
          } else if (action.key === 'dispatch') {
            alert.status = '已派单'
            alert.steps = alert.steps.map(step => (step.name === '网格员上门' ? { ...step, state: 'doing' } : step))
          } else {
            alert.status = '已呼叫'
          }
          this.tip(res.message || '指令已下发')
        })
        .catch(err => this.tip(err.message || '操作失败'))
        .finally(() => {
          alert.busy = false
        })
    },
    tip(message) {
      uni.showToast({ title: message, icon: 'none', duration: 2000 })
    }
  }
}
</script>

<style>
.alert-card {
  margin-top: 20rpx;
  padding: 26rpx;
  background-color: #ffffff;
  border: 1rpx solid #e9f0f1;
  border-left: 8rpx solid #d9e5e7;
  border-radius: 26rpx;
  box-shadow: 0 14rpx 30rpx rgba(9, 61, 64, 0.05);
}

.level-high {
  border-left-color: #e0484d;
}

.level-medium {
  border-left-color: #e0951c;
}

.level-low {
  border-left-color: #3b82f6;
}

.evidence {
  display: flex;
  flex-wrap: wrap;
  margin-top: 14rpx;
}

.evidence-item {
  padding: 6rpx 14rpx;
  margin: 0 12rpx 10rpx 0;
  border-radius: 12rpx;
  font-size: 19rpx;
  color: #5b7378;
  background-color: #f4f9f9;
}

.status-text {
  margin-left: auto;
  font-size: 20rpx;
  color: #93a8ad;
}

.rule-item {
  display: flex;
  align-items: stretch;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.rule-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.rule-line {
  width: 8rpx;
  border-radius: 999rpx;
  margin: 4rpx 16rpx 4rpx 0;
}
</style>
