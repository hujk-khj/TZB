<template>
  <view class="page">
    <view class="page-head">
      <view class="page-title">统计看板</view>
      <view class="page-sub">守护覆盖 · 处置效率 · 服务结构</view>
    </view>

    <view class="chips">
      <view
        class="chip"
        v-for="item in ranges"
        :key="item.key"
        :class="{ 'chip-active': range === item.key }"
        @tap="switchRange(item.key)"
      >
        {{ item.name }}
      </view>
    </view>

    <!-- 关键指标 -->
    <view class="stat-grid">
      <view class="stat-card" v-for="item in summary.kpis" :key="item.label">
        <view class="stat-line" style="background-color: #0f9d8a"></view>
        <view class="stat-label">{{ item.label }}</view>
        <view class="stat-value">{{ item.value }}<text class="stat-unit">{{ item.unit }}</text></view>
        <view class="stat-foot">{{ item.foot }}</view>
      </view>
    </view>

    <!-- 预警趋势 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">预警处置量趋势</view>
          <view class="card-sub">单位：件 · 处置率保持在 98% 以上</view>
        </view>
        <text class="tag tag-ok">稳定</text>
      </view>
      <view class="chart">
        <view class="chart-col" v-for="(value, index) in summary.trend.values" :key="index">
          <text class="chart-number">{{ value }}</text>
          <view class="chart-bar" :style="{ height: barHeight(value) }"></view>
          <view class="chart-label">{{ summary.trend.labels[index] }}</view>
        </view>
      </view>
    </view>

    <!-- 风险分布 -->
    <view class="card">
      <view class="card-title">风险等级分布</view>
      <view class="stack">
        <view
          class="stack-item"
          v-for="item in summary.risk"
          :key="item.label"
          :style="{ width: riskPercent(item.count) + '%', backgroundColor: item.color }"
        ></view>
      </view>
      <view class="legend">
        <view class="legend-row" v-for="item in summary.risk" :key="item.label">
          <view class="dot" :style="{ backgroundColor: item.color }"></view>
          <text class="legend-name">{{ item.label }}</text>
          <text class="legend-value">{{ item.count }} 人次</text>
          <text class="legend-value">{{ riskPercent(item.count) }}%</text>
        </view>
      </view>
    </view>

    <!-- 情绪分布 -->
    <view class="card">
      <view class="card-title">情绪分布</view>
      <view class="card-sub">基于语音情绪识别与照护人打卡合并计算</view>
      <view class="stack">
        <view
          class="stack-item"
          v-for="item in summary.moods"
          :key="item.label"
          :style="{ width: item.value + '%', backgroundColor: item.color }"
        ></view>
      </view>
      <view class="legend">
        <view class="legend-row" v-for="item in summary.moods" :key="item.label">
          <view class="dot" :style="{ backgroundColor: item.color }"></view>
          <text class="legend-name">{{ item.label }}</text>
          <text class="legend-value">{{ item.value }}%</text>
        </view>
      </view>
    </view>

    <!-- 服务结构 -->
    <view class="card">
      <view class="card-title">服务开展情况</view>
      <view class="progress-row" v-for="item in summary.services" :key="item.label">
        <view class="progress-head">
          <text class="progress-name">{{ item.label }}</text>
          <text class="progress-value">{{ item.count }} 次</text>
        </view>
        <view class="progress">
          <view class="progress-inner" :style="{ width: item.percent + '%' }"></view>
        </view>
      </view>
    </view>

    <!-- 智能建议 -->
    <view class="card">
      <view class="card-title">智能改进建议</view>
      <view class="card-sub">由 AI 结合预警与处置数据生成，可一键转为随访任务</view>
      <view class="suggest-item" v-for="item in summary.suggestions" :key="item.title">
        <view class="suggest-line" :class="'suggest-' + item.level"></view>
        <view class="flex1">
          <view class="list-title">{{ item.title }}</view>
          <view class="list-sub">{{ item.desc }}</view>
        </view>
        <view class="btn btn-ghost btn-sm" @tap="convertTask(item)">转任务</view>
      </view>
    </view>

    <sos-button :offset="40" />
  </view>
</template>

<script>
import api from '@/common/api.js'

export default {
  data() {
    return {
      range: '7d',
      ranges: [
        { key: '7d', name: '近 7 天' },
        { key: '30d', name: '近 30 天' },
        { key: '90d', name: '近 90 天' }
      ],
      summary: {
        kpis: [],
        trend: { labels: [], values: [] },
        risk: [],
        moods: [],
        services: [],
        suggestions: []
      }
    }
  },
  computed: {
    riskTotal() {
      return this.summary.risk.reduce((total, item) => total + item.count, 0)
    }
  },
  onLoad() {
    this.loadSummary()
  },
  methods: {
    loadSummary() {
      api.analytics
        .summary(this.range)
        .then(data => {
          this.summary = data
        })
        .catch(err => this.tip(err.message || '看板数据加载失败'))
    },
    switchRange(key) {
      if (this.range === key) return
      this.range = key
      this.loadSummary()
    },
    convertTask(item) {
      api.followup
        .create({ title: item.title, desc: item.desc, level: item.level, source: 'analytics' })
        .then(res => this.tip(res.message || '已生成随访任务，可在预警页查看'))
        .catch(err => this.tip(err.message || '转任务失败'))
    },
    barHeight(value) {
      const values = this.summary.trend.values
      if (!values.length) return '0rpx'
      const max = Math.max.apply(null, values)
      const ratio = max ? value / max : 0
      return uni.upx2px(Math.round(50 + ratio * 170)) + 'px'
    },
    riskPercent(count) {
      if (!this.riskTotal) return 0
      return Math.round((count / this.riskTotal) * 100)
    },
    tip(message) {
      uni.showToast({ title: message, icon: 'none', duration: 2000 })
    }
  }
}
</script>

<style>
.chart-number {
  font-size: 18rpx;
  color: #93a8ad;
  margin-bottom: 8rpx;
}

.suggest-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.suggest-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.suggest-line {
  width: 8rpx;
  height: 56rpx;
  border-radius: 999rpx;
  margin-right: 16rpx;
  background-color: #3b82f6;
}

.suggest-high {
  background-color: #e0484d;
}

.suggest-medium {
  background-color: #e0951c;
}

.suggest-low {
  background-color: #3b82f6;
}
</style>
