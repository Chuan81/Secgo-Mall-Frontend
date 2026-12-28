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
  --ink: #191b35;
  --muted: #666b83;
  --surface: #f6f7fb;
  --line: #e6e8f0;
  --el-color-primary: #5146e5;
  --el-color-primary-light-3: #7068eb;
  --el-color-primary-light-5: #9b95f1;
  --el-color-primary-light-7: #c8c5f9;
  --el-color-primary-light-8: #dedcfd;
  --el-color-primary-light-9: #f0efff;
  --el-color-primary-dark-2: #3e34c8;
  --el-text-color-primary: var(--ink);
  --el-text-color-regular: #484e64;
  --el-text-color-placeholder: #83889c;
  --el-border-color: #d9dce7;
  --el-border-color-light: var(--line);
  --el-border-radius-base: 9px;
}

*:focus-visible { outline: 3px solid #8780fd; outline-offset: 3px; }
body { color: var(--ink); background: var(--surface); }
body .el-card { --el-card-border-radius: 16px; }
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
.page-title { margin: 0; font-size: 22px; font-weight: 700; color: var(--ink); }
.page-desc { margin: 4px 0 0; font-size: 14px; color: var(--muted); }
.back-btn { margin-bottom: 8px; padding: 0; font-size: 14px; }
</style>
