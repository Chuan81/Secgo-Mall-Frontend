<template>
  <div v-if="authLoading" class="app-loading">
    <el-icon class="loading-icon" :size="40" color="#409eff">
      <Loading />
    </el-icon>
    <p>加载中...</p>
  </div>
  <router-view v-else />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from './stores/useAuthStore'
import { Loading } from '@element-plus/icons-vue'

const authStore = useAuthStore()
const authLoading = ref(true)

onMounted(async () => {
  await authStore.initializeAuth()
  authLoading.value = false
})
</script>

<style>
/* 全局重置 */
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
  color: #909399;
  font-size: 14px;
}
.loading-icon { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

/* 页面通用容器 */
.page-container { max-width: 1400px; margin: 0 auto; }

/* 页面标题栏 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}
.page-header-content {}
.page-title { margin: 0; font-size: 22px; font-weight: 700; color: #303133; }
.page-desc { margin: 4px 0 0; font-size: 14px; color: #909399; }
.back-btn { margin-bottom: 8px; padding: 0; font-size: 14px; }
</style>
