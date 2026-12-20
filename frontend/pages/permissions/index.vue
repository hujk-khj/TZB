<template>
  <view class="page">
    <view class="page-head">
      <view class="page-title">权限管理</view>
      <view class="page-sub">角色分级 · 数据最小可见 · 全量审计留痕</view>
    </view>

    <view class="tip-bar">
      当前身份：村委管理员 · 可管理 4 类角色、128 名守护对象
    </view>

    <!-- 角色 -->
    <view class="role-grid">
      <view class="role-card" v-for="role in roles" :key="role.id">
        <view class="row-between">
          <view class="list-title">{{ role.name }}</view>
          <text class="role-count">{{ role.count }} 人</text>
        </view>
        <view class="list-sub">{{ role.desc }}</view>
      </view>
    </view>

    <!-- 成员 -->
    <view class="card">
      <view class="card-head">
        <view>
          <view class="card-title">成员列表</view>
          <view class="card-sub">按最小必要原则授权，离岗自动回收</view>
        </view>
        <text class="link" @tap="invite">邀请成员</text>
      </view>
      <view class="list-item" v-for="member in members" :key="member.name">
        <view class="avatar">{{ member.name.substring(0, 1) }}</view>
        <view class="flex1 ml12">
          <view class="list-title">{{ member.name }} <text class="tag tag-soft ml8">{{ member.role }}</text></view>
          <view class="list-sub">{{ member.scope }} · {{ member.phone }}</view>
        </view>
        <text class="tag" :class="member.state === '在线' ? 'tag-ok' : 'tag-soft'">{{ member.state }}</text>
      </view>
    </view>

    <!-- 权限矩阵 -->
    <view class="card">
      <view class="card-title">权限矩阵</view>
      <view class="card-sub">读写 / 只读 / 本人 / 无 四级控制，按模块独立配置</view>

      <view class="matrix">
        <view class="matrix-row matrix-head">
          <text class="matrix-cell cell-module">模块</text>
          <text class="matrix-cell">管理员</text>
          <text class="matrix-cell">医生</text>
          <text class="matrix-cell">网格员</text>
          <text class="matrix-cell">家属</text>
        </view>
        <view class="matrix-row" v-for="row in matrix" :key="row.module">
          <text class="matrix-cell cell-module">{{ row.module }}</text>
          <text class="matrix-cell" :class="cellClass(row.admin)">{{ row.admin }}</text>
          <text class="matrix-cell" :class="cellClass(row.doctor)">{{ row.doctor }}</text>
          <text class="matrix-cell" :class="cellClass(row.grid)">{{ row.grid }}</text>
          <text class="matrix-cell" :class="cellClass(row.family)">{{ row.family }}</text>
        </view>
      </view>
    </view>

    <!-- 安全设置 -->
    <view class="card">
      <view class="card-title">安全策略</view>
      <view class="card-sub">面向等保二级要求，默认全部开启</view>
      <view class="toggle-row">
        <view class="flex1">
          <view class="list-title">二次验证</view>
          <view class="list-sub">导出档案、修改权限时需短信验证</view>
        </view>
        <switch :checked="security.twoFactor" color="#0f9d8a" @change="toggle('twoFactor', $event)" />
      </view>
      <view class="toggle-row">
        <view class="flex1">
          <view class="list-title">页面水印</view>
          <view class="list-sub">展示操作人账号与时间，防止拍照外传</view>
        </view>
        <switch :checked="security.watermark" color="#0f9d8a" @change="toggle('watermark', $event)" />
      </view>
      <view class="toggle-row">
        <view class="flex1">
          <view class="list-title">手机号脱敏</view>
          <view class="list-sub">列表仅展示前三位与后四位</view>
        </view>
        <switch :checked="security.maskPhone" color="#0f9d8a" @change="toggle('maskPhone', $event)" />
      </view>
      <view class="toggle-row">
        <view class="flex1">
          <view class="list-title">无操作自动退出</view>
          <view class="list-sub">当前设置：{{ security.sessionMinutes }} 分钟</view>
        </view>
        <view class="btn btn-ghost btn-sm" @tap="editSession">调整</view>
      </view>
    </view>

    <!-- 审计日志 -->
    <view class="card">
      <view class="card-title">审计日志</view>
      <view class="card-sub">所有敏感操作可追溯到人、设备与时间</view>
      <view class="audit-item" v-for="log in auditLogs" :key="log.time + log.name">
        <view class="audit-dot"></view>
        <view class="flex1">
          <view class="list-title">{{ log.name }} · {{ log.action }}</view>
          <view class="list-sub">对象：{{ log.target }}</view>
        </view>
        <text class="audit-time">{{ log.time }}</text>
      </view>
      <view class="btn btn-ghost btn-block" @tap="exportAudit">导出审计日志</view>
    </view>

    <sos-button :offset="40" />
  </view>
</template>

<script>
import api from '@/common/api.js'

export default {
  data() {
    return {
      roles: [],
      members: [],
      matrix: [],
      auditLogs: [],
      security: { twoFactor: true, watermark: true, maskPhone: true, sessionMinutes: 30 }
    }
  },
  onLoad() {
    this.loadData()
  },
  methods: {
    loadData() {
      Promise.all([api.permission.roles(), api.permission.matrix(), api.permission.auditLogs()])
        .then(([roleRes, matrixRes, auditRes]) => {
          this.roles = roleRes.roles || []
          this.members = roleRes.members || []
          this.matrix = matrixRes.matrix || []
          this.security = matrixRes.security || this.security
          this.auditLogs = auditRes.list || []
        })
        .catch(err => this.tip(err.message || '权限数据加载失败'))
    },
    cellClass(value) {
      if (value === '读写') return 'cell-write'
      if (value === '无') return 'cell-none'
      return ''
    },
    editSession() {
      const options = [15, 30, 60, 120]
      uni.showActionSheet({
        itemList: options.map(n => `${n} 分钟`),
        success: res => {
          const minutes = options[res.tapIndex]
          if (!minutes || minutes === this.security.sessionMinutes) return
          api.permission
            .updateSecurity({ sessionMinutes: minutes })
            .then(r => {
              if (r.security) this.security = r.security
              this.tip(r.message || '安全策略已更新')
            })
            .catch(err => this.tip(err.message || '安全策略更新失败'))
        }
      })
    },
    invite() {
      api.permission
        .invite({ role: 'family' })
        .then(res => this.tip(res.message || '已生成邀请链接，有效期 24 小时'))
        .catch(err => this.tip(err.message || '邀请失败'))
    },
    exportAudit() {
      api.permission
        .exportAudit()
        .then(res => this.tip(res.message || '审计日志导出任务已提交'))
        .catch(err => this.tip(err.message || '提交失败'))
    },
    toggle(key, event) {
      const value = event.detail.value
      const prev = this.security[key]
      this.security[key] = value
      api.permission
        .updateSecurity({ [key]: value })
        .then(res => {
          if (res.security) this.security = res.security
          this.tip(res.message || '安全策略已更新')
        })
        .catch(err => {
          this.security[key] = prev
          this.tip(err.message || '安全策略更新失败')
        })
    },
    tip(message) {
      uni.showToast({ title: message, icon: 'none', duration: 2000 })
    }
  }
}
</script>

<style>
.tip-bar {
  margin-top: 20rpx;
  padding: 20rpx 24rpx;
  border-radius: 20rpx;
  font-size: 21rpx;
  color: #0b6b60;
  background-color: #eafaf6;
  border: 1rpx solid #cdf1e8;
}

.role-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 6rpx;
}

.role-card {
  width: 341rpx;
  margin-top: 16rpx;
  padding: 22rpx;
  background-color: #ffffff;
  border: 1rpx solid #e9f0f1;
  border-radius: 24rpx;
}

.role-count {
  font-size: 22rpx;
  font-weight: 700;
  color: #0f9d8a;
}

.matrix {
  margin-top: 18rpx;
  border: 1rpx solid #eef5f5;
  border-radius: 18rpx;
  overflow: hidden;
}

.matrix-row {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-bottom: 1rpx solid #f3f8f8;
}

.matrix-row:last-child {
  border-bottom: 0;
}

.matrix-head {
  background-color: #f6fbfb;
}

.matrix-cell {
  width: 16.5%;
  padding: 16rpx 4rpx;
  text-align: center;
  font-size: 19rpx;
  color: #5b7378;
}

.cell-module {
  width: 34%;
  text-align: left;
  padding-left: 16rpx;
  color: #0f2830;
  font-weight: 600;
}

.cell-write {
  color: #0f8a5e;
  font-weight: 600;
}

.cell-none {
  color: #b6c6c9;
}

.audit-item {
  display: flex;
  align-items: flex-start;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.audit-item:last-child {
  border-bottom: 0;
}

.audit-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  margin: 12rpx 14rpx 0 4rpx;
  background-color: #0f9d8a;
}

.audit-time {
  font-size: 18rpx;
  color: #a2b3b7;
  margin-left: 10rpx;
}
</style>
