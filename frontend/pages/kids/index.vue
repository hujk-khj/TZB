<template>
  <view class="page page-tab">
    <view class="page-head">
      <view class="page-title">儿童关怀</view>
      <view class="page-sub">情绪识别 · AI 陪伴 · 家校对护</view>
    </view>

    <!-- 儿童档案头卡 -->
    <view class="kid-banner">
      <view class="row">
        <view class="kid-avatar">{{ (profile.name || '·').substring(0, 1) }}</view>
        <view class="flex1 ml16">
          <view class="kid-name">{{ profile.name || '加载中' }}</view>
          <view class="kid-meta">{{ profile.meta }}</view>
        </view>
        <text class="kid-tag">留守儿童</text>
      </view>
      <view class="kid-guardians">
        <text class="kid-guardian" v-for="person in profile.guardians" :key="person">{{ person }}</text>
      </view>
      <view class="kid-mood-line">
        当前情绪：<text class="kid-mood">{{ profile.moodText }}</text>
        <text class="kid-mood-time">{{ profile.moodUpdatedAt }}</text>
      </view>
    </view>

    <!-- 情绪打卡 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">今日情绪打卡</view>
          <view class="card-sub">由照护人选择，AI 会结合语音与互动记录综合判断</view>
        </view>
      </view>
      <view class="mood-row">
        <view
          class="mood"
          v-for="item in moods"
          :key="item.key"
          :class="{ 'mood-selected': profile.mood === item.key }"
          @tap="recordMood(item)"
        >
          <view class="face" :class="'face-' + item.key">
            <view class="face-eye face-eye-left"></view>
            <view class="face-eye face-eye-right"></view>
            <view class="face-mouth"></view>
          </view>
          <text class="mood-label">{{ item.label }}</text>
        </view>
      </view>
      <view class="card-note">情绪数据仅用于关怀服务与风险研判，不会对外公开。</view>
    </view>

    <!-- 关怀评估 -->
    <view class="card">
      <view class="card-title">关怀评估</view>
      <view class="card-sub">近 7 天综合评分 · 低于 60 分自动生成关怀任务</view>
      <view class="progress-row" v-for="item in profile.screening" :key="item.key">
        <view class="progress-head">
          <text class="progress-name">{{ item.label }}</text>
          <text class="progress-value">{{ item.value }} 分 · {{ item.note }}</text>
        </view>
        <view class="progress">
          <view class="progress-inner" :class="scoreClass(item.value)" :style="{ width: item.value + '%' }"></view>
        </view>
      </view>
    </view>

    <!-- 互动记录 -->
    <view class="card">
      <view class="card-title">互动记录</view>
      <view class="card-sub">语音陪伴、家属通话与老师连线全程留痕</view>
      <view class="timeline-item" v-for="item in interactions" :key="item.time + item.title">
        <view class="timeline-axis">
          <view class="timeline-dot" :class="'timeline-' + item.state"></view>
          <view class="timeline-line"></view>
        </view>
        <view class="flex1">
          <view class="row-between">
            <view class="list-title">{{ item.title }}</view>
            <text class="list-sub">{{ item.time }}</text>
          </view>
          <view class="list-sub">{{ item.desc }}</view>
        </view>
      </view>
    </view>

    <!-- 关怀计划 -->
    <view class="card">
      <view class="card-title">关怀计划</view>
      <view class="card-sub">按周执行的固定动作，完成后自动计入考核</view>
      <view class="care-item" v-for="item in profile.care" :key="item.title">
        <view class="care-check" :class="{ 'care-done': item.done }">{{ item.done ? '✓' : '' }}</view>
        <view class="flex1 ml12">
          <view class="list-title">{{ item.title }}</view>
          <view class="list-sub">{{ item.desc }}</view>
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
      profile: {
        name: '',
        meta: '',
        guardians: [],
        mood: '',
        moodText: '',
        moodUpdatedAt: '',
        screening: [],
        care: []
      },
      interactions: [],
      moods: [
        { key: 'happy', label: '开心' },
        { key: 'calm', label: '平稳' },
        { key: 'sad', label: '低落' },
        { key: 'afraid', label: '害怕' },
        { key: 'angry', label: '烦躁' }
      ]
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
      return api.child
        .detail('C-01')
        .then(profile => {
          this.profile = profile
          this.interactions = profile.interactions || []
        })
        .catch(err => this.tip(err.message || '儿童档案加载失败'))
    },
    recordMood(mood) {
      if (this.profile.mood === mood.key) return
      api.child
        .saveMood(this.profile.id || 'C-01', mood.key)
        .then(res => {
          this.profile.mood = res.mood
          this.profile.moodText = res.moodText
          this.profile.moodUpdatedAt = res.moodUpdatedAt
          this.tip(`已记录：${mood.label}`)
        })
        .catch(err => this.tip(err.message || '记录失败'))
    },
    scoreClass(value) {
      if (value < 60) return 'progress-danger'
      if (value < 80) return 'progress-warn'
      return ''
    },
    tip(message) {
      uni.showToast({ title: message, icon: 'none', duration: 2000 })
    }
  }
}
</script>

<style>
.kid-banner {
  margin-top: 20rpx;
  padding: 28rpx;
  border-radius: 30rpx;
  background-image: linear-gradient(135deg, #0f9d8a, #0a5f57);
  box-shadow: 0 18rpx 36rpx rgba(10, 95, 87, 0.26);
}

.kid-avatar {
  width: 88rpx;
  height: 88rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  font-weight: 700;
  color: #0b6b60;
  background-color: #eafffb;
}

.kid-name {
  font-size: 34rpx;
  font-weight: 700;
  color: #ffffff;
}

.kid-meta {
  font-size: 21rpx;
  color: rgba(255, 255, 255, 0.78);
  margin-top: 4rpx;
}

.kid-tag {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-size: 18rpx;
  color: #eafffb;
  background-color: rgba(255, 255, 255, 0.18);
}

.kid-guardians {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20rpx;
}

.kid-guardian {
  padding: 6rpx 16rpx;
  margin: 0 12rpx 10rpx 0;
  border-radius: 12rpx;
  font-size: 19rpx;
  color: #eafffb;
  background-color: rgba(255, 255, 255, 0.14);
}

.kid-mood-line {
  margin-top: 6rpx;
  font-size: 21rpx;
  color: rgba(255, 255, 255, 0.8);
}

.kid-mood {
  font-weight: 700;
  color: #ffffff;
}

.kid-mood-time {
  margin-left: 12rpx;
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.62);
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  padding-top: 22rpx;
}

.timeline-axis {
  width: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.timeline-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  margin-top: 8rpx;
  background-color: #17a673;
}

.timeline-warn {
  background-color: #e0951c;
}

.timeline-line {
  flex: 1;
  width: 2rpx;
  min-height: 40rpx;
  background-color: #eef4f4;
  margin-top: 8rpx;
}

.timeline-item:last-child .timeline-line {
  display: none;
}

.care-item {
  display: flex;
  align-items: flex-start;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.care-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.care-check {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 2rpx solid #d5e2e4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  color: #ffffff;
  margin-top: 2rpx;
}

.care-done {
  border-color: #0f9d8a;
  background-color: #0f9d8a;
}
</style>
