<template>
  <el-container class="app-layout">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="app-aside">
      <div class="aside-header" @click="router.push('/')">
        <div class="aside-logo">
          <Lightning v-if="isCollapse" style="font-size:22px" />
          <template v-else>
            <Lightning style="font-size:22px" />
            <span class="aside-brand">Secgo-Mall</span>
          </template>
        </div>
      </div>

      <el-scrollbar>
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          router
          class="aside-menu"
          background-color="#1d2a3a"
          text-color="rgba(255,255,255,0.7)"
          active-text-color="#409eff"
        >
          <el-menu-item index="/">
            <el-icon><HomeFilled /></el-icon>
            <template #title>首页</template>
          </el-menu-item>

          <el-sub-menu index="shop">
            <template #title>
              <el-icon><Goods /></el-icon>
              <span>商城管理</span>
            </template>
            <el-menu-item index="/products">商品列表</el-menu-item>
            <el-menu-item index="/seckill/active">秒杀活动</el-menu-item>
            <el-menu-item index="/orders">我的订单</el-menu-item>
          </el-sub-menu>

          <!-- 管理员菜单 -->
          <template v-if="authStore.isAdmin">
            <el-divider class="menu-divider" />
            <el-sub-menu index="admin">
              <template #title>
                <el-icon><Setting /></el-icon>
                <span>管理后台</span>
              </template>
              <el-menu-item index="/products/create">
                <el-icon><Plus /></el-icon>
                <template #title>创建商品</template>
              </el-menu-item>
              <el-menu-item index="/seckill/all">
                <el-icon><DataBoard /></el-icon>
                <template #title>全部秒杀</template>
              </el-menu-item>
              <el-menu-item index="/seckill/create">
                <el-icon><Timer /></el-icon>
                <template #title>创建秒杀</template>
              </el-menu-item>
              <el-menu-item index="/orders/manage">
                <el-icon><List /></el-icon>
                <template #title>订单管理</template>
              </el-menu-item>
            </el-sub-menu>
          </template>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <!-- 主区域 -->
    <el-container>
      <!-- 顶栏 -->
      <el-header class="app-header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="isCollapse = !isCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/" class="header-breadcrumb">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.path !== '/'">{{ routeName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-dropdown trigger="click">
            <span class="user-info">
              <el-avatar :size="32" :style="{ background: authStore.isAdmin ? '#f56c6c' : '#409eff' }">
                {{ authStore.username?.charAt(0)?.toUpperCase() }}
              </el-avatar>
              <span class="user-name">{{ authStore.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/profile')">
                  <el-icon><User /></el-icon>个人信息
                </el-dropdown-item>
                <el-dropdown-item @click="router.push('/profile/password')">
                  <el-icon><Key /></el-icon>修改密码
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/useAuthStore'
import {
  HomeFilled, Goods, Lightning, List, Plus, DataBoard, Timer,
  Setting, Fold, Expand, ArrowDown, User, Key, SwitchButton,
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const isCollapse = ref(false)
const activeMenu = computed(() => route.path)

const routeName = computed(() => {
  const map = {
    '/products': '商品列表',
    '/products/create': '创建商品',
    '/seckill/active': '秒杀活动',
    '/seckill/all': '全部秒杀',
    '/seckill/create': '创建秒杀',
    '/orders': '我的订单',
    '/orders/manage': '订单管理',
    '/profile': '个人信息',
    '/profile/password': '修改密码',
  }
  // 匹配动态路由
  if (route.path.startsWith('/products/')) {
    return route.path.endsWith('/edit') ? '编辑商品' : '商品详情'
  }
  if (route.path.startsWith('/seckill/')) {
    return '秒杀详情'
  }
  if (route.path.startsWith('/orders/')) {
    return '订单详情'
  }
  return map[route.path] || ''
})

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-layout { height: 100vh; }

/* 侧边栏 */
.app-aside {
  background: #1d2a3a;
  transition: width 0.3s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.aside-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  cursor: pointer;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  flex-shrink: 0;
}
.aside-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #409eff;
}
.aside-brand {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, #409eff, #8bc4ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.aside-menu {
  border-right: none;
  flex: 1;
}
.menu-divider {
  margin: 8px 16px;
  border-color: rgba(255,255,255,0.06);
}

/* 顶栏 */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 24px;
  height: 60px !important;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  color: #606266;
  transition: color 0.2s;
}
.collapse-btn:hover { color: #409eff; }
.header-breadcrumb :deep(.el-breadcrumb__inner) { font-size: 14px; }
.header-right { display: flex; align-items: center; gap: 16px; }
.user-info {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.2s;
}
.user-info:hover { background: #f5f7fa; }
.user-name { font-size: 14px; color: #303133; }

/* 内容区 */
.app-main {
  background: #f0f2f5;
  padding: 24px;
  overflow-y: auto;
}
</style>
