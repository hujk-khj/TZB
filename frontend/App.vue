<script>
export default {
  onLaunch() {
    // 应用启动：可在此处恢复登录态、上报设备信息
    console.log('[乡邻守护] App Launch')
  },
  onShow() {
    console.log('[乡邻守护] App Show')
  }
}
</script>

<style>
/* ============================================================
   全局样式（uni-app 全端通用，单位统一使用 rpx）
   主题色：品牌青绿 #0f9d8a / #0b8b7b，状态色 ok #17a673、
   warn #e0951c、danger #e0484d、blue #3b82f6
   ============================================================ */
page {
  background-color: #f3f7f8;
  color: #0f2830;
  font-size: 24rpx;
  line-height: 1.55;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
}

view,
text,
input,
button,
scroll-view {
  box-sizing: border-box;
}

.page {
  padding: 24rpx 24rpx 60rpx;
}

.page-tab {
  padding-bottom: 180rpx;
}

/* ---------------- 页面标题 ---------------- */
.page-head {
  padding: 8rpx 4rpx 4rpx;
}

.page-title {
  font-size: 42rpx;
  font-weight: 700;
  letter-spacing: -0.5rpx;
  line-height: 1.3;
}

.page-sub {
  font-size: 21rpx;
  color: #7b8f95;
  margin-top: 8rpx;
}

.head-actions {
  display: flex;
  margin-top: 22rpx;
}

.head-actions .btn {
  flex: 1;
  margin-right: 16rpx;
}

.head-actions .btn:last-child {
  margin-right: 0;
}

/* ---------------- 按钮 ---------------- */
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72rpx;
  padding: 0 26rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1;
}

.btn-primary {
  color: #ffffff;
  background-image: linear-gradient(135deg, #17b5a0, #0b8b7b);
  box-shadow: 0 10rpx 22rpx rgba(15, 157, 138, 0.24);
}

.btn-ghost {
  color: #375158;
  background-color: #ffffff;
  border: 1rpx solid #e6eef0;
}

.btn-danger {
  color: #ffffff;
  background-image: linear-gradient(135deg, #f0555a, #c92a31);
}

.btn-sm {
  height: 56rpx;
  padding: 0 20rpx;
  border-radius: 14rpx;
  font-size: 21rpx;
  font-weight: 600;
}

.btn-block {
  width: 100%;
  margin-top: 20rpx;
}

.btn-disabled {
  opacity: 0.5;
}

/* ---------------- 卡片 ---------------- */
.card {
  background-color: #ffffff;
  border: 1rpx solid #e9f0f1;
  border-radius: 28rpx;
  padding: 26rpx;
  margin-top: 20rpx;
  box-shadow: 0 14rpx 30rpx rgba(9, 61, 64, 0.05);
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.card-title {
  font-size: 28rpx;
  font-weight: 700;
}

.card-sub {
  font-size: 21rpx;
  color: #7b8f95;
  margin-top: 4rpx;
}

.card-note {
  font-size: 20rpx;
  color: #93a8ad;
  line-height: 1.7;
  margin-top: 18rpx;
}

.card-actions {
  display: flex;
  margin-top: 20rpx;
}

.card-actions .btn {
  margin-right: 14rpx;
}

.card-actions .btn:last-child {
  margin-right: 0;
}

.link {
  font-size: 21rpx;
  color: #0f9d8a;
  font-weight: 600;
}

/* ---------------- 标签 ---------------- */
.tag {
  display: inline-block;
  padding: 0 12rpx;
  border-radius: 999rpx;
  font-size: 18rpx;
  font-weight: 600;
  line-height: 34rpx;
}

.tag-danger {
  color: #c23b40;
  background-color: rgba(224, 72, 77, 0.1);
}

.tag-warn {
  color: #b3740c;
  background-color: rgba(224, 149, 28, 0.14);
}

.tag-ok {
  color: #0f8a5e;
  background-color: rgba(23, 166, 115, 0.11);
}

.tag-info {
  color: #2a6ecb;
  background-color: rgba(59, 130, 246, 0.11);
}

.tag-soft {
  color: #5b7378;
  background-color: #f0f6f6;
  font-weight: 500;
}

/* ---------------- 通用布局 ---------------- */
.row {
  display: flex;
  align-items: center;
}

.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.row-start {
  display: flex;
  align-items: flex-start;
}

.flex1 {
  flex: 1;
  min-width: 0;
}

.ml8 { margin-left: 8rpx; }
.ml12 { margin-left: 12rpx; }
.ml16 { margin-left: 16rpx; }
.mt8 { margin-top: 8rpx; }
.mt12 { margin-top: 12rpx; }
.mt16 { margin-top: 16rpx; }
.mt20 { margin-top: 20rpx; }

.muted { color: #7b8f95; }
.small { font-size: 21rpx; }
.bold { font-weight: 700; }

.divider {
  height: 1rpx;
  background-color: #f0f5f6;
  margin: 20rpx 0;
}

.chev {
  font-size: 26rpx;
  color: #b6c6c9;
  margin-left: 6rpx;
}

/* ---------------- 统计卡片 ---------------- */
.stat-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.stat-card {
  position: relative;
  width: 341rpx;
  margin-top: 20rpx;
  padding: 24rpx 22rpx;
  background-color: #ffffff;
  border: 1rpx solid #e9f0f1;
  border-radius: 26rpx;
  overflow: hidden;
}

.stat-line {
  position: absolute;
  top: 0;
  left: 26rpx;
  right: 26rpx;
  height: 6rpx;
  border-radius: 0 0 6rpx 6rpx;
  opacity: 0.8;
}

.stat-label {
  font-size: 21rpx;
  color: #7b8f95;
}

.stat-value {
  font-size: 46rpx;
  font-weight: 700;
  line-height: 1.2;
  margin-top: 8rpx;
}

.stat-unit {
  font-size: 20rpx;
  font-weight: 400;
  color: #7b8f95;
  margin-left: 6rpx;
}

.stat-foot {
  font-size: 18rpx;
  color: #93a8ad;
  line-height: 1.55;
  margin-top: 8rpx;
}

/* ---------------- 图表 ---------------- */
.seg-tabs {
  display: flex;
  background-color: #f1f7f7;
  border-radius: 16rpx;
  padding: 4rpx;
}

.seg {
  flex: 1;
  text-align: center;
  font-size: 21rpx;
  color: #7b8f95;
  padding: 10rpx 0;
  border-radius: 12rpx;
}

.seg.active {
  background-color: #ffffff;
  color: #075e54;
  font-weight: 700;
  box-shadow: 0 4rpx 10rpx rgba(9, 61, 64, 0.07);
}

.chart {
  display: flex;
  align-items: flex-end;
  height: 300rpx;
  margin-top: 26rpx;
}

.chart-col {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}

.chart-bar {
  width: 34rpx;
  border-radius: 14rpx 14rpx 4rpx 4rpx;
  background-image: linear-gradient(180deg, #5fe3cd, #0f9d8a);
}

.chart-label {
  font-size: 18rpx;
  color: #93a8ad;
  margin-top: 12rpx;
}

.stack {
  display: flex;
  height: 22rpx;
  border-radius: 999rpx;
  overflow: hidden;
  background-color: #eef4f4;
  margin-top: 22rpx;
}

.stack-item {
  height: 100%;
}

.legend {
  margin-top: 18rpx;
}

.legend-row {
  display: flex;
  align-items: center;
  padding: 10rpx 0;
}

.dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  margin-right: 12rpx;
}

.legend-name {
  flex: 1;
  font-size: 22rpx;
  color: #375158;
}

.legend-value {
  font-size: 21rpx;
  color: #7b8f95;
  margin-left: 16rpx;
}

/* ---------------- 预警条目 ---------------- */
.alert-item {
  display: flex;
  align-items: flex-start;
  padding: 20rpx;
  margin-top: 16rpx;
  border-radius: 20rpx;
  background-color: #fbfdfd;
  border-left: 6rpx solid #d9e5e7;
}

.alert-high {
  background-color: rgba(224, 72, 77, 0.045);
  border-left-color: #e0484d;
}

.alert-medium {
  background-color: rgba(224, 149, 28, 0.05);
  border-left-color: #e0951c;
}

.alert-low {
  background-color: rgba(59, 130, 246, 0.045);
  border-left-color: #3b82f6;
}

.alert-main {
  flex: 1;
  min-width: 0;
}

.alert-title {
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1.45;
}

.alert-desc {
  font-size: 20rpx;
  color: #7b8f95;
  line-height: 1.6;
  margin-top: 4rpx;
}

.alert-time {
  font-size: 19rpx;
  color: #a2b3b7;
  margin-left: 12rpx;
  font-weight: 400;
}

/* ---------------- 列表 ---------------- */
.list-item {
  display: flex;
  align-items: flex-start;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.list-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.list-title {
  font-size: 24rpx;
  font-weight: 600;
}

.list-sub {
  font-size: 20rpx;
  color: #7b8f95;
  line-height: 1.6;
  margin-top: 4rpx;
}

.avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 700;
  color: #ffffff;
  background-image: linear-gradient(135deg, #2bc7b1, #0b8b7b);
}

/* ---------------- 进度条 ---------------- */
.progress-row {
  margin-top: 20rpx;
}

.progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.progress-name {
  font-size: 22rpx;
  color: #375158;
}

.progress-value {
  font-size: 21rpx;
  color: #7b8f95;
}

.progress {
  height: 14rpx;
  border-radius: 999rpx;
  background-color: #eef4f4;
  overflow: hidden;
}

.progress-inner {
  height: 100%;
  border-radius: 999rpx;
  background-image: linear-gradient(90deg, #4fd6bf, #0f9d8a);
}

.progress-warn {
  background-image: linear-gradient(90deg, #f6c05a, #e0951c);
}

.progress-danger {
  background-image: linear-gradient(90deg, #f47a7e, #e0484d);
}

/* ---------------- 环形图 ---------------- */
.ring {
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-inner {
  width: 136rpx;
  height: 136rpx;
  border-radius: 50%;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ring-value {
  font-size: 34rpx;
  font-weight: 700;
  line-height: 1.1;
}

.ring-label {
  font-size: 18rpx;
  color: #7b8f95;
  margin-top: 4rpx;
}

/* ---------------- 筛选 chips ---------------- */
.chips {
  display: flex;
  margin-top: 18rpx;
}

.chip {
  padding: 10rpx 22rpx;
  margin-right: 14rpx;
  border-radius: 999rpx;
  font-size: 21rpx;
  color: #5b7378;
  background-color: #ffffff;
  border: 1rpx solid #e6eef0;
}

.chip-active {
  color: #ffffff;
  background-color: #0f9d8a;
  border-color: #0f9d8a;
  font-weight: 600;
}

.chip:last-child {
  margin-right: 0;
}

/* ---------------- 搜索框 ---------------- */
.search {
  display: flex;
  align-items: center;
  height: 76rpx;
  padding: 0 22rpx;
  margin-top: 18rpx;
  border-radius: 20rpx;
  background-color: #ffffff;
  border: 1rpx solid #e6eef0;
}

.search-icon {
  font-size: 24rpx;
  color: #a2b3b7;
  margin-right: 12rpx;
}

.search-input {
  flex: 1;
  font-size: 23rpx;
  color: #0f2830;
}

/* ---------------- 快捷入口 ---------------- */
.quick-grid {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
}

.quick-card {
  width: 341rpx;
  display: flex;
  align-items: center;
  padding: 22rpx;
  background-color: #ffffff;
  border: 1rpx solid #e9f0f1;
  border-radius: 26rpx;
}

.quick-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  font-weight: 700;
  color: #ffffff;
  margin-right: 16rpx;
  background-image: linear-gradient(135deg, #2bc7b1, #0b8b7b);
}

.quick-icon-blue {
  background-image: linear-gradient(135deg, #7aa8f7, #2f6fd0);
}

.quick-title {
  font-size: 23rpx;
  font-weight: 600;
}

.quick-sub {
  font-size: 18rpx;
  color: #93a8ad;
  margin-top: 2rpx;
}

/* ---------------- 情绪表情（纯 CSS，避免图片与 SVG） ---------------- */
.mood-row {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
}

.mood {
  width: 118rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 0;
  border-radius: 22rpx;
  border: 1rpx solid #e6eef0;
  background-color: #fdfefe;
}

.mood-selected {
  border-color: #8fdbcd;
  background-color: #f0fcf9;
}

.mood-label {
  font-size: 19rpx;
  color: #7b8f95;
  margin-top: 10rpx;
}

.mood-selected .mood-label {
  color: #0b8b7b;
  font-weight: 600;
}

.face {
  position: relative;
  width: 62rpx;
  height: 62rpx;
  border-radius: 50%;
  border: 4rpx solid currentColor;
  color: #90a7ad;
}

.mood-selected .face {
  color: #0f9d8a;
}

.face-eye {
  position: absolute;
  top: 19rpx;
  width: 7rpx;
  height: 7rpx;
  border-radius: 50%;
  background-color: currentColor;
}

.face-eye-left {
  left: 15rpx;
}

.face-eye-right {
  right: 15rpx;
}

.face-mouth {
  position: absolute;
  left: 50%;
  bottom: 12rpx;
  margin-left: -15rpx;
  width: 30rpx;
  height: 14rpx;
  border: 4rpx solid currentColor;
  border-bottom: 0;
  border-radius: 30rpx 30rpx 0 0;
}

.face-calm .face-mouth {
  height: 0;
  border: 0;
  border-top: 4rpx solid currentColor;
  border-radius: 0;
  bottom: 16rpx;
}

.face-sad .face-mouth,
.face-angry .face-mouth {
  border: 4rpx solid currentColor;
  border-top: 0;
  border-radius: 0 0 30rpx 30rpx;
  height: 14rpx;
}

.face-afraid .face-mouth {
  width: 16rpx;
  height: 16rpx;
  margin-left: -8rpx;
  border: 4rpx solid currentColor;
  border-radius: 50%;
}

/* ---------------- 预警处置流程 ---------------- */
.steps {
  display: flex;
  margin-top: 16rpx;
}

.step {
  flex: 1;
  text-align: center;
  font-size: 18rpx;
  color: #a2b3b7;
  position: relative;
}

.step-done {
  color: #0f9d8a;
  font-weight: 600;
}

.step-doing {
  color: #e0951c;
  font-weight: 600;
}

/* ---------------- 悬浮求助按钮 ---------------- */
.sos-fab {
  position: fixed;
  right: 26rpx;
  bottom: 140rpx;
  width: 108rpx;
  height: 108rpx;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  background-image: linear-gradient(135deg, #f2565b, #c81e26);
  box-shadow: 0 16rpx 32rpx rgba(200, 30, 38, 0.34);
  z-index: 30;
}

.sos-fab-text {
  font-size: 25rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  line-height: 1.2;
}

.sos-fab-sub {
  font-size: 16rpx;
  opacity: 0.85;
}

/* ---------------- 底部弹层 ---------------- */
.mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(5, 26, 29, 0.55);
  z-index: 90;
  display: flex;
  align-items: flex-end;
}

.sheet {
  width: 100%;
  background-color: #ffffff;
  border-radius: 36rpx 36rpx 0 0;
  padding: 32rpx 28rpx 40rpx;
}

.sheet-title {
  font-size: 32rpx;
  font-weight: 700;
}

.sheet-sub {
  font-size: 21rpx;
  color: #7b8f95;
  margin-top: 6rpx;
  line-height: 1.6;
}

.contact-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f1f6f7;
}

.contact-item:last-child {
  border-bottom: 0;
}

/* ---------------- 空状态 ---------------- */
.empty {
  padding: 70rpx 0;
  text-align: center;
  font-size: 22rpx;
  color: #a2b3b7;
}

/* ---------------- 开关行 ---------------- */
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 0;
  border-bottom: 1rpx solid #f3f8f8;
}

.toggle-row:last-child {
  border-bottom: 0;
}
</style>
