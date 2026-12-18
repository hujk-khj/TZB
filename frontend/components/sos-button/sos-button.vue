<template>
  <view>
    <!-- 悬浮求助按钮 -->
    <view class="sos-fab" :style="fabStyle" @tap="openSheet">
      <text class="sos-fab-text">SOS</text>
      <text class="sos-fab-sub">一键求助</text>
    </view>

    <!-- 求助弹层 -->
    <view class="mask" v-if="visible" @tap="visible = false">
      <view class="sheet" @tap.stop>
        <view class="row-between">
          <view class="flex1">
            <view class="sheet-title">一键求助</view>
            <view class="sheet-sub">将同时通知家属、村委值班室与结对网格员，并上传最近 10 秒体征数据。</view>
          </view>
          <text class="sheet-close" @tap="visible = false">✕</text>
        </view>

        <view class="contact-item" v-for="item in contacts" :key="item.id" @tap="contactId = item.id">
          <view class="flex1">
            <view class="list-title">
              {{ item.name }}
              <text class="tag tag-soft ml8">{{ item.role }}</text>
            </view>
            <view class="list-sub">{{ item.phone }} · {{ item.desc }}</view>
          </view>
          <view class="radio" :class="{ 'radio-on': contactId === item.id }"></view>
        </view>

        <view class="btn btn-danger btn-block" :class="{ 'btn-disabled': sending }" @tap="trigger">
          {{ sending ? '正在呼叫…' : '立即求助' }}
        </view>
        <view class="btn btn-ghost btn-block" @tap="visible = false">取消</view>
        <view class="card-note">求助记录会同步写入健康档案与审计日志，便于事后追溯。</view>
      </view>
    </view>
  </view>
</template>

<script>
import api from '@/common/api.js'

export default {
  name: 'sos-button',
  props: {
    // 悬浮按钮距底部距离（rpx）：tabBar 页面需抬高，二级页面可传 40
    offset: {
      type: Number,
      default: 140
    }
  },
  computed: {
    fabStyle() {
      return { bottom: uni.upx2px(this.offset) + 'px' }
    }
  },
  data() {
    return {
      visible: false,
      sending: false,
      contactId: 'family',
      contacts: [
        { id: 'family', name: '家属 李敏', role: '第一联系人', phone: '138****6721', desc: '女儿 · 同镇 3 公里' },
        { id: 'village', name: '村委值班室', role: '24 小时', phone: '0791-****880', desc: '青山村党群服务中心' },
        { id: 'grid', name: '网格员 刘敏', role: '结对帮扶', phone: '137****8890', desc: '负责 3 号院片区' }
      ]
    }
  },
  methods: {
    openSheet() {
      this.visible = true
      // 求助前给一次明确的震动反馈
      if (uni.vibrateShort) uni.vibrateShort({ type: 'medium' })
    },
    trigger() {
      if (this.sending) return
      this.sending = true
      api.sos
        .trigger({ contactId: this.contactId, scene: 'manual', source: 'app' })
        .then(res => {
          this.visible = false
          uni.showToast({ title: res.message || '求助已发出', icon: 'none', duration: 2200 })
        })
        .catch(err => {
          uni.showToast({ title: err.message || '求助失败，请直接拨打电话', icon: 'none' })
        })
        .finally(() => {
          this.sending = false
        })
    }
  }
}
</script>

<style>
.sheet-close {
  font-size: 30rpx;
  color: #a2b3b7;
  padding: 4rpx 0 4rpx 20rpx;
}

.radio {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  border: 2rpx solid #d5e2e4;
  margin-left: 16rpx;
}

.radio-on {
  border-color: #0f9d8a;
  background-color: #0f9d8a;
  box-shadow: inset 0 0 0 8rpx #ffffff;
}
</style>
