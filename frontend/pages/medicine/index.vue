<template>
  <view class="page page-tab">
    <view class="page-head">
      <view class="page-title">服药管理</view>
      <view class="page-sub">定时提醒 · 打卡留痕 · 漏服与重复服药干预</view>
    </view>

    <!-- 依从率 -->
    <view class="card">
      <view class="row">
        <view class="ring" :style="{ backgroundImage: ringStyle }">
          <view class="ring-inner">
            <text class="ring-value">{{ adherence.rate }}%</text>
            <text class="ring-label">今日依从率</text>
          </view>
        </view>
        <view class="ml16 flex1">
          <view class="list-title">今日已完成 {{ adherence.taken }} / {{ adherence.total }} 次</view>
          <view class="list-sub">本周漏服集中在午间 12:00 时段，建议提前 30 分钟提醒。</view>
          <view class="row mt12">
            <text class="tag tag-ok">按时 {{ adherence.taken }}</text>
            <text class="tag tag-warn ml8">待服 {{ adherenceRest }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 重复服药提醒 -->
    <view class="card duplicate-card" v-if="duplicate">
      <view class="row-between">
        <view class="row">
          <view class="warn-icon">!</view>
          <view class="ml12">
            <view class="list-title">重复服药风险</view>
            <view class="list-sub">{{ duplicate.drug }} · {{ duplicate.gap }}</view>
          </view>
        </view>
        <text class="tag tag-warn">待确认</text>
      </view>
      <view class="card-actions">
        <view class="btn btn-primary btn-sm" @tap="confirmDuplicate">确认本次服用</view>
        <view class="btn btn-ghost btn-sm" @tap="contactDoctor">联系签约医生</view>
      </view>
    </view>

    <!-- 今日计划 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">今日服药计划</view>
          <view class="card-sub">共 {{ plans.length }} 个时段 · 支持打卡与补提醒</view>
        </view>
        <text class="tag tag-soft">{{ today }}</text>
      </view>

      <view class="plan-item" v-for="plan in plans" :key="plan.id">
        <view class="plan-time">
          <text class="plan-clock">{{ plan.time }}</text>
          <text class="plan-dot" :class="'dot-' + plan.status"></text>
        </view>
        <view class="flex1">
          <view class="list-title">{{ plan.drug }}</view>
          <view class="list-sub">{{ plan.person }} · {{ plan.dose }} · {{ plan.desc }}</view>
          <view class="list-sub" v-if="plan.status === 'taken'">已服 {{ plan.takenAt }}</view>
          <view class="list-sub danger-text" v-if="plan.status === 'overdue'">{{ plan.overdue }}</view>
          <view class="list-sub" v-if="plan.reminded">已补发提醒</view>
        </view>
        <view class="plan-action">
          <text class="tag tag-ok" v-if="plan.status === 'taken'">已完成</text>
          <view class="btn btn-primary btn-sm" v-else-if="plan.status === 'overdue'" @tap="checkin(plan)">立即打卡</view>
          <view class="btn btn-ghost btn-sm" v-else @tap="remind(plan)">提醒</view>
        </view>
      </view>
      <view class="empty" v-if="!plans.length">今日暂无服药计划</view>
    </view>

    <!-- 药品库存 -->
    <view class="card">
      <view class="card-title">药品库存</view>
      <view class="card-sub">库存不足 7 天时自动提醒家属补药</view>
      <view class="progress-row" v-for="drug in drugs" :key="drug.name">
        <view class="progress-head">
          <text class="progress-name">{{ drug.name }} <text class="muted small">{{ drug.person }}</text></text>
          <text class="progress-value" :class="{ 'danger-text': drug.state === 'warn' }">剩余 {{ drug.remain }} 片 / {{ drug.days }} 天</text>
        </view>
        <view class="progress">
          <view
            class="progress-inner"
            :class="{ 'progress-warn': drug.state === 'warn' }"
            :style="{ width: drugPercent(drug) + '%' }"
          ></view>
        </view>
        <view class="list-sub">{{ drug.spec }}</view>
      </view>
    </view>

    <!-- 提醒设置 -->
    <view class="card">
      <view class="card-title">提醒设置</view>
      <view class="card-sub">设置对当前守护对象生效，可随时调整</view>
      <view class="toggle-row">
        <view class="flex1">
          <view class="list-title">语音播报提醒</view>
          <view class="list-sub">到点由终端语音播报药名与剂量</view>
        </view>
        <switch :checked="settings.voice" color="#0f9d8a" @change="toggle('voice', $event)" />
      </view>
      <view class="toggle-row">
        <view class="flex1">
          <view class="list-title">同步通知家属</view>
          <view class="list-sub">打卡与漏服结果实时推送家属端</view>
        </view>
        <switch :checked="settings.family" color="#0f9d8a" @change="toggle('family', $event)" />
      </view>
      <view class="toggle-row">
        <view class="flex1">
          <view class="list-title">库存不足预警</view>
          <view class="list-sub">剩余不足 7 天时提醒补药</view>
        </view>
        <switch :checked="settings.stock" color="#0f9d8a" @change="toggle('stock', $event)" />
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
      today: '12-17',
      plans: [],
      drugs: [],
      adherence: { rate: 0, taken: 0, total: 0 },
      duplicate: null,
      settings: { voice: true, family: true, stock: true }
    }
  },
  computed: {
    adherenceRest() {
      return Math.max(this.adherence.total - this.adherence.taken, 0)
    },
    ringStyle() {
      const rate = Math.min(Math.max(this.adherence.rate, 0), 100)
      return `conic-gradient(#0f9d8a 0 ${rate}%, #edf4f4 ${rate}% 100%)`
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
      const plansTask = api.medication
        .plans()
        .then(res => {
          this.plans = (res.plans || []).map(item => ({ ...item, reminded: false }))
          this.drugs = res.drugs || []
          this.adherence = res.adherence || { rate: 0, taken: 0, total: 0 }
          this.duplicate = res.duplicateWarning || null
          const parts = String(res.date || '').split('-')
          if (parts.length === 3) this.today = `${parts[1]}-${parts[2]}`
        })
        .catch(err => this.tip(err.message || '服药计划加载失败'))
      const settingsTask = api.medication
        .settings()
        .then(res => {
          this.settings = { voice: !!res.voice, family: !!res.family, stock: !!res.stock }
        })
        .catch(() => {})
      return Promise.all([plansTask, settingsTask])
    },
    checkin(plan) {
      if (plan.status === 'taken') {
        this.tip('该时段已完成打卡')
        return
      }
      api.medication
        .checkin(plan.id)
        .then(res => {
          plan.status = 'taken'
          plan.takenAt = res.takenAt
          plan.overdue = ''
          this.adherence.taken = Math.min(this.adherence.taken + 1, this.adherence.total)
          this.adherence.rate = Math.round((this.adherence.taken / this.adherence.total) * 100)
          this.tip('打卡成功，已同步家属与村医')
        })
        .catch(err => this.tip(err.message || '打卡失败'))
    },
    remind(plan) {
      api.medication
        .remind(plan.id)
        .then(res => {
          plan.reminded = true
          this.tip(res.message || '已补发提醒')
        })
        .catch(err => this.tip(err.message || '提醒失败'))
    },
    confirmDuplicate() {
      if (!this.duplicate) return
      api.medication
        .confirmDuplicate(this.duplicate.planId || 'M-1200', '家属确认按医嘱服用')
        .then(res => {
          this.duplicate = null
          this.tip(res.message || '已报备签约医生')
        })
        .catch(err => this.tip(err.message || '操作失败'))
    },
    contactDoctor() {
      api.contact
        .call({ scene: 'doctor', target: '陈医生' })
        .then(res => this.tip(res.message || '正在呼叫签约医生 陈医生…'))
        .catch(err => this.tip(err.message || '呼叫失败'))
    },
    toggle(key, event) {
      const value = event.detail.value
      const prev = this.settings[key]
      this.settings[key] = value
      api.medication
        .saveSettings({ [key]: value })
        .then(res => {
          this.settings = { voice: !!res.voice, family: !!res.family, stock: !!res.stock }
          this.tip(res.message || '设置已保存')
        })
        .catch(err => {
          this.settings[key] = prev
          this.tip(err.message || '设置保存失败')
        })
    },
    drugPercent(drug) {
      return Math.min(Math.round((drug.remain / 30) * 100), 100)
    },
    tip(message) {
      uni.showToast({ title: message, icon: 'none', duration: 2000 })
    }
  }
}
</script>

<style>
.duplicate-card {
  border-color: #f6e3c4;
  background-color: #fffdf8;
}

.warn-icon {
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 700;
  color: #ffffff;
  background-image: linear-gradient(135deg, #f6c05a, #e0951c);
}

.plan-item {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.plan-item:last-child {
  border-bottom: 0;
}

.plan-time {
  width: 108rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.plan-clock {
  font-size: 28rpx;
  font-weight: 700;
}

.plan-dot {
  width: 44rpx;
  height: 6rpx;
  border-radius: 999rpx;
  margin-top: 10rpx;
  background-color: #d9e5e7;
}

.dot-taken {
  background-color: #17a673;
}

.dot-overdue {
  background-color: #e0484d;
}

.dot-pending {
  background-color: #3b82f6;
}

.plan-action {
  margin-left: 12rpx;
}

.danger-text {
  color: #c23b40;
}
</style>
