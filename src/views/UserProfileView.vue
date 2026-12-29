<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">个人信息</h2>
        <p class="page-desc">查看您的账户信息</p>
      </div>
    </div>

    <el-row justify="center">
      <el-col :xs="24" :md="16" :lg="12">
        <el-card shadow="never" class="profile-card">
          <div class="profile-avatar">
            <el-avatar :size="80" :style="{ background: authStore.isAdmin ? 'var(--el-color-danger)' : 'var(--el-color-primary)', fontSize: '32px' }">
              {{ authStore.username?.charAt(0)?.toUpperCase() }}
            </el-avatar>
            <div class="profile-name">{{ authStore.username }}</div>
            <el-tag :type="authStore.isAdmin ? 'danger' : 'primary'" effect="plain">
              {{ authStore.isAdmin ? '管理员' : '普通用户' }}
            </el-tag>
          </div>
          <el-divider />
          <div class="profile-info">
            <div class="pinfo-row"><span class="pinfo-label">用户 ID</span><span class="pinfo-value">{{ authStore.uid }}</span></div>
            <div class="pinfo-row"><span class="pinfo-label">用户名</span><span class="pinfo-value">{{ authStore.username }}</span></div>
            <div class="pinfo-row"><span class="pinfo-label">角色</span><span class="pinfo-value">{{ authStore.isAdmin ? '管理员' : '普通用户' }}</span></div>
          </div>
          <el-divider />
          <el-button type="primary" round @click="$router.push('/profile/password')" style="width:100%">
            修改密码
          </el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/useAuthStore'
const authStore = useAuthStore()
</script>

<style scoped>
.profile-card {
  border-radius: 16px;
  border: none;
  padding: 12px;
  text-align: center;
}
.profile-avatar { padding: 20px 0 8px; }
.profile-name { font-family: var(--display); overflow-wrap: anywhere; font-size: 22px; font-weight: 700; color: var(--ink); margin: 16px 0 8px; }
.profile-info { padding: 0 12px; }
.pinfo-row {
  display: flex; justify-content: space-between; padding: 14px 0;
  border-bottom: 1px solid var(--line);
}
.pinfo-row:last-child { border-bottom: none; }
.pinfo-label { flex-shrink: 0; margin-right: 8px; font-size: 14px; color: var(--muted); }
.pinfo-value { overflow-wrap: anywhere; min-width: 0; font-size: 14px; color: var(--ink); font-weight: 500; }
</style>
