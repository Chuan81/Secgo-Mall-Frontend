<template>
  <header class="site-header">
    <div class="bar">
      <RouterLink to="/" class="brand">
        <img src="/favicon.svg" width="36" height="36" alt="" />Secgo-Mall
      </RouterLink>
      <nav aria-label="商城导航">
        <RouterLink
          v-for="item in links" :key="item.to" :to="item.to"
          :class="{ active: !route.meta.admin && item.routes.includes(route.name) }"
        >
          <el-icon><component :is="item.icon" /></el-icon>{{ item.label }}
        </RouterLink>
      </nav>
      <el-dropdown v-if="authStore.isAdmin" trigger="click" @command="navigate">
        <button class="menu-trigger" :class="{ active: route.meta.admin }">
          管理后台 <el-icon><ArrowDown /></el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-for="link in adminLinks" :key="link.to" :command="link.to">
              <el-icon><component :is="link.icon" /></el-icon>{{ link.label }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-dropdown trigger="click" @command="navigate">
        <button class="menu-trigger account" aria-label="账户菜单">
          <span class="avatar">{{ authStore.username.charAt(0).toUpperCase() }}</span>
          <span class="username">{{ authStore.username }}</span>
          <el-icon><ArrowDown /></el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="/profile"><el-icon><User /></el-icon>个人信息</el-dropdown-item>
            <el-dropdown-item command="/profile/password"><el-icon><Key /></el-icon>修改密码</el-dropdown-item>
            <el-dropdown-item divided command="logout"><el-icon><SwitchButton /></el-icon>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
  <main class="app-main">
    <router-view :key="route.path" />
  </main>
</template>

<script setup>
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/useAuthStore'
import {
  House, Goods, Lightning, Tickets, Plus, DataBoard, Timer,
  List, ArrowDown, User, Key, SwitchButton,
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const links = [
  { to: '/', routes: ['Home'], icon: House, label: '首页' },
  { to: '/products', routes: ['ProductList', 'ProductDetail'], icon: Goods, label: '全部商品' },
  { to: '/seckill/active', routes: ['SeckillActive', 'SeckillDetail'], icon: Lightning, label: '限时秒杀' },
  { to: '/orders', routes: ['OrderList', 'OrderDetail'], icon: Tickets, label: '我的订单' },
]
const adminLinks = [
  { to: '/products/create', icon: Plus, label: '创建商品' },
  { to: '/seckill/all', icon: DataBoard, label: '全部秒杀' },
  { to: '/seckill/create', icon: Timer, label: '创建秒杀' },
  { to: '/orders/manage', icon: List, label: '订单管理' },
]

function navigate(command) {
  if (command === 'logout') {
    authStore.logout()
    return router.replace('/login')
  }
  router.push(command)
}
</script>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: white;
  border-bottom: 1px solid var(--line);
}
.bar, .brand, nav, nav a, .menu-trigger { display: flex; align-items: center; }
.bar, .app-main { width: min(1200px, 92%); margin: auto; }
.bar { height: 74px; gap: clamp(12px, 2vw, 32px); }
a { color: inherit; text-decoration: none; }
.brand { gap: 9px; font: 700 22px Arial, sans-serif; letter-spacing: -.8px; white-space: nowrap; }
nav { align-self: stretch; margin: 0 auto 0 3%; gap: clamp(18px, 3vw, 48px); }
nav a { height: 100%; gap: 7px; font-size: 15px; color: var(--muted); position: relative; }
nav .el-icon { font-size: 19px; }
nav .active::after {
  content: '';
  position: absolute;
  bottom: 0;
  inset-inline: 0;
  height: 3px;
  background: currentColor;
  border-radius: 3px 3px 0 0;
}
nav a:hover, .menu-trigger:hover, .bar .active { color: var(--el-color-primary); }
.active { font-weight: 600; }
.menu-trigger { gap: 6px; color: var(--ink); cursor: pointer; border: 0; background: none; font: inherit; min-height: 44px; }
.username { max-width: 10ch; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.avatar {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #ecebff;
  color: var(--el-color-primary);
  font-weight: 700;
  font-size: 16px;
}
.app-main { padding: 32px 0 56px; }
@media (max-width: 1024px) {
  .username, nav .el-icon { display: none; }
  nav { margin-left: 0; }
}
@media (max-width: 800px) {
  .bar { height: 60px; gap: 12px; }
  .brand { font-size: 18px; gap: 6px; margin-right: auto; }
  .brand img { width: 30px; height: 30px; }
  .account .el-icon { display: none; }
  nav {
    position: fixed;
    inset: auto 0 0;
    border-top: 1px solid var(--line);
    background: white;
    padding-bottom: env(safe-area-inset-bottom);
    gap: 0;
  }
  nav a { flex: 1; font-size: 12px; flex-direction: column; justify-content: center; gap: 4px; height: 62px; }
  nav .el-icon { display: inline-flex; font-size: 21px; }
  nav .active::after { display: none; }
  .app-main { padding: 22px 0 calc(86px + env(safe-area-inset-bottom)); }
}
</style>
