<template>
  <view class="page page-tab">
    <view class="page-head">
      <view class="page-title">健康档案</view>
      <view class="page-sub">一人一档 · 体征 / 用药 / 随访全量留存</view>
    </view>

    <view class="search">
      <text class="search-icon">搜</text>
      <input class="search-input" v-model="keyword" placeholder="搜索姓名、住址或标签" placeholder-class="search-holder" />
    </view>

    <view class="chips">
      <view
        class="chip"
        v-for="item in filters"
        :key="item.key"
        :class="{ 'chip-active': filter === item.key }"
        @tap="filter = item.key"
      >
        {{ item.name }}
      </view>
    </view>

    <view class="record-card" v-for="record in filteredRecords" :key="record.id">
      <view class="row-between" @tap="toggle(record)">
        <view class="row flex1">
          <view class="avatar">{{ record.name.substring(0, 1) }}</view>
          <view class="ml12 flex1">
            <view class="list-title">{{ record.name }}</view>
            <view class="list-sub">{{ record.meta }} · {{ record.address }}</view>
          </view>
        </view>
        <text class="tag" :class="levelTag(record.level)">{{ levelText(record.level) }}</text>
        <text class="chev">{{ selectedId === record.id ? '⌃' : '›' }}</text>
      </view>

      <view class="record-tags">
        <text class="tag tag-soft" v-for="tag in record.tags" :key="tag">{{ tag }}</text>
      </view>

      <!-- 展开详情 -->
      <view class="record-detail" v-if="selectedId === record.id">
        <view class="divider"></view>

        <view class="vital-grid">
          <view class="vital-card" v-for="vital in record.vitals" :key="vital.label">
            <view class="vital-label">{{ vital.label }}</view>
            <view class="vital-value" :class="'vital-' + vital.state">{{ vital.value }}</view>
            <view class="vital-unit">{{ vital.unit }}</view>
          </view>
        </view>

        <view class="detail-block">
          <view class="detail-title">长期用药</view>
          <view class="list-sub" v-for="med in record.meds" :key="med">· {{ med }}</view>
        </view>

        <view class="detail-block">
          <view class="detail-title">随访记录</view>
          <view class="history-item" v-for="item in record.history" :key="item.date + item.title">
            <text class="history-date">{{ item.date }}</text>
            <view class="flex1">
              <view class="list-title">{{ item.title }}</view>
              <view class="list-sub">{{ item.desc }}</view>
            </view>
          </view>
        </view>

        <view class="detail-block">
          <view class="detail-title">联系与授权</view>
          <view class="list-sub">家属：{{ record.guardian }}</view>
          <view class="list-sub">联系电话：{{ record.phone }}</view>
        </view>

        <view class="card-actions">
          <view class="btn btn-primary btn-sm" @tap.stop="applyAccess(record)">申请查看完整档案</view>
          <view class="btn btn-ghost btn-sm" @tap.stop="contactGuardian(record)">联系家属</view>
        </view>
      </view>
    </view>

    <view class="empty" v-if="!filteredRecords.length">没有匹配的档案</view>

    <sos-button />
  </view>
</template>

<script>
import api from '@/common/api.js'

export default {
  data() {
    return {
      records: [],
      keyword: '',
      filter: 'all',
      selectedId: 'R-001',
      filters: [
        { key: 'all', name: '全部' },
        { key: 'high', name: '高危' },
        { key: 'chronic', name: '慢病' },
        { key: 'child', name: '儿童' }
      ]
    }
  },
  computed: {
    filteredRecords() {
      const keyword = this.keyword.trim()
      return this.records.filter(record => {
        const matchFilter =
          this.filter === 'all' ||
          (this.filter === 'high' && record.level === 'high') ||
          (this.filter === 'chronic' && record.tags.indexOf('慢病') > -1) ||
          (this.filter === 'child' && record.tags.indexOf('儿童') > -1)
        const matchKeyword =
          !keyword ||
          record.name.indexOf(keyword) > -1 ||
          record.address.indexOf(keyword) > -1 ||
          record.tags.join('').indexOf(keyword) > -1
        return matchFilter && matchKeyword
      })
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
      return api.record
        .list()
        .then(res => {
          this.records = res.list || []
          if (this.records.length && !this.records.some(item => item.id === this.selectedId)) {
            this.selectedId = this.records[0].id
          }
        })
        .catch(err => this.tip(err.message || '档案加载失败'))
    },
    toggle(record) {
      this.selectedId = this.selectedId === record.id ? '' : record.id
    },
    applyAccess(record) {
      api.record
        .accessRequest(record.id)
        .then(res => this.tip(res.message || '已向家属发送档案查看申请'))
        .catch(err => this.tip(err.message || '申请失败'))
    },
    contactGuardian(record) {
      api.contact
        .call({ scene: 'guardian', target: record.guardian, refId: record.id })
        .then(res => this.tip(res.message || '正在呼叫 ' + record.guardian))
        .catch(err => this.tip(err.message || '呼叫失败'))
    },
    levelText(level) {
      return { high: '高危', medium: '中危', low: '低危' }[level] || '平稳'
    },
    levelTag(level) {
      return { high: 'tag-danger', medium: 'tag-warn', low: 'tag-info' }[level] || 'tag-soft'
    },
    tip(message) {
      uni.showToast({ title: message, icon: 'none', duration: 2000 })
    }
  }
}
</script>

<style>
.search-holder {
  color: #a2b3b7;
  font-size: 23rpx;
}

.record-card {
  margin-top: 20rpx;
  padding: 24rpx;
  background-color: #ffffff;
  border: 1rpx solid #e9f0f1;
  border-radius: 26rpx;
  box-shadow: 0 14rpx 30rpx rgba(9, 61, 64, 0.05);
}

.record-tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: 14rpx;
}

.record-tags .tag {
  margin-right: 12rpx;
}

.record-detail {
  margin-top: 8rpx;
}

.vital-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.vital-card {
  width: 48%;
  padding: 18rpx;
  margin-bottom: 14rpx;
  border-radius: 18rpx;
  background-color: #f7fbfb;
  border: 1rpx solid #eef5f5;
}

.vital-label {
  font-size: 20rpx;
  color: #7b8f95;
}

.vital-value {
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1.3;
  margin-top: 4rpx;
}

.vital-unit {
  font-size: 18rpx;
  color: #93a8ad;
}

.vital-ok {
  color: #0f8a5e;
}

.vital-warn {
  color: #b3740c;
}

.vital-danger {
  color: #c23b40;
}

.detail-block {
  margin-top: 20rpx;
}

.detail-title {
  font-size: 23rpx;
  font-weight: 700;
  margin-bottom: 10rpx;
}

.history-item {
  display: flex;
  align-items: flex-start;
  padding: 12rpx 0;
}

.history-date {
  width: 92rpx;
  font-size: 20rpx;
  color: #93a8ad;
  margin-top: 2rpx;
}
</style>
