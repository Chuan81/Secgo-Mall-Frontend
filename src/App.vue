<template>
  <div v-if="authLoading" class="app-loading" role="status">
    <el-icon class="loading-icon" :size="40" color="var(--el-color-primary)">
      <Loading />
    </el-icon>
    <p>加载中...</p>
  </div>
  <ElConfigProvider v-else :locale="zhCn">
    <router-view />
  </ElConfigProvider>
</template>

<script setup>
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Loading } from '@element-plus/icons-vue'

const router = useRouter()
const authLoading = ref(true)

onMounted(async () => {
  await router.isReady()
  authLoading.value = false
})
</script>

<style>
:root {
  --display: Georgia, "Songti SC", SimSun, "Noto Serif CJK SC", serif;
  --paper: #fffef8;
  --sun: #ff963f;
  --el-color-danger: #b44322;
  --el-color-danger-light-3: #ca562e;
  --el-color-danger-dark-2: #953619;
  --el-fill-color-light: #f5f3ea;
  --el-bg-color-overlay: var(--paper);
  --el-bg-color: var(--paper);
  --el-color-success: #497046;
  --el-color-warning: #98601a;
  --el-color-info: var(--muted);
  --el-text-color-secondary: var(--muted);
  --ink: #29291f;
  --muted: #69685d;
  --surface: #faf8ef;
  --line: #deddd1;
  --el-color-primary: #455736;
  --el-color-primary-light-3: #667753;
  --el-color-primary-light-5: #97a387;
  --el-color-primary-light-7: #c4cbb7;
  --el-color-primary-light-8: #dce0d1;
  --el-color-primary-light-9: #eff1e8;
  --el-color-primary-dark-2: #303f26;
  --el-text-color-primary: var(--ink);
  --el-text-color-regular: #444438;
  --el-text-color-placeholder: #838276;
  --el-border-color: #cccbbe;
  --el-border-color-light: var(--line);
  --el-border-radius-base: 9px;
}

*:focus-visible { outline: 3px solid #d96a2d; outline-offset: 3px; }
body { color: var(--ink); background: var(--surface); }
body .el-card {
  --el-card-border-radius: 12px;
  --el-card-bg-color: var(--paper);
  --el-card-border-color: var(--line);
  box-shadow: none;
}
body .el-button:not(.is-text, .is-link) { border-radius: 99px; }
body .el-card__header { font: 600 20px/1.4 var(--display); }
body .el-table { --el-table-header-bg-color: #f2f0e6; --el-table-border-color: var(--line); }
.wordmark { display: inline-flex; align-items: center; gap: 9px; font: bold 27px Georgia, serif; letter-spacing: -1px; }
.landscape {
  color: #fffdf2;
  background: linear-gradient(110deg, #181b1870, transparent 70%),
    linear-gradient(0deg, #13180ecc, transparent 65%), url('/hills.jpg') center / cover #484e36;
}
body .el-message-box { max-width: calc(100vw - 32px); }
@media (max-width: 480px) {
  .pagination-wrap .el-pagination { --el-pagination-button-width: 26px; }
  .pagination-wrap .el-pager li { min-width: 26px; padding: 0 3px; }
  .form-card .el-form-item { display: block; }
  .form-card .el-form-item .el-form-item__label { width: auto !important; }
  .form-card .el-form-item .el-form-item__content { margin-left: 0 !important; }
  .form-card .el-input-number, .form-card .el-date-editor.el-input { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0s !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body, #app { height: 100%; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif; }

.app-loading {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--muted);
  font-size: 14px;
}
.loading-icon { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

/* 页面通用容器 */
.page-container { max-width: 1200px; margin: 0 auto; }

/* 页面标题栏 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}
.page-header-content { min-width: 0; overflow-wrap: anywhere; }
.page-title { margin: 0; font: 600 clamp(26px, 3vw, 38px)/1.3 var(--display); color: var(--ink); }
.page-desc { margin: 4px 0 0; font-size: 14px; color: var(--muted); }
.back-btn { margin-bottom: 8px; padding: 0; font-size: 14px; }
</style>
