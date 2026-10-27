<template>
  <div class="home">
    <!-- 欢迎横幅 -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1 class="welcome-title">欢迎回来，{{ authStore.username }} 👋</h1>
        <p class="welcome-desc">{{ authStore.isAdmin ? '您以管理员身份登录，可管理商品、秒杀和订单' : '浏览商品、参与秒杀、管理订单' }}</p>
      </div>
    </div>

    <!-- 统计卡片 - 可点击 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="12" :sm="6" v-for="card in statsCards" :key="card.title">
        <el-card shadow="hover" class="stat-card" :style="{ '--stat-color': card.color }" @click="card.path ? $router.push(card.path) : null">
          <div class="stat-inner">
            <div class="stat-icon" :style="{ background: card.bg }">
              <el-icon :size="28"><component :is="card.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-title">{{ card.title }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-row :gutter="20" class="action-row">
      <el-col :xs="24" :sm="8" v-for="action in quickActions" :key="action.title">
        <el-card shadow="hover" class="action-card" @click="$router.push(action.path)">
          <div class="action-inner" :style="{ background: action.gradient }">
            <el-icon :size="40" class="action-icon"><component :is="action.icon" /></el-icon>
            <div class="action-text">
              <div class="action-name">{{ action.title }}</div>
              <div class="action-desc">{{ action.desc }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/useAuthStore'
import { Goods, Lightning, List, User } from '@element-plus/icons-vue'

const authStore = useAuthStore()

const statsCards = [
  { title: '商品总数', value: '浏览', icon: Goods, color: '#409eff', bg: 'rgba(64,158,255,0.1)', path: '/products' },
  { title: '秒杀活动', value: '抢购', icon: Lightning, color: '#f56c6c', bg: 'rgba(245,108,108,0.1)', path: '/seckill/active' },
  { title: '我的订单', value: '管理', icon: List, color: '#67c23a', bg: 'rgba(103,194,58,0.1)', path: '/orders' },
  { title: '身份', value: authStore.isAdmin ? '管理员' : '用户', icon: User, color: '#e6a23c', bg: 'rgba(230,162,60,0.1)', path: '/profile' },
]

const quickActions = [
  { title: '限时秒杀', desc: '超值商品限时抢购', icon: Lightning, path: '/seckill/active', gradient: 'linear-gradient(135deg, #f56c6c, #e04040)' },
  { title: '浏览商品', desc: '查看全部可选商品', icon: Goods, path: '/products', gradient: 'linear-gradient(135deg, #409eff, #2d7fd3)' },
  { title: '我的订单', desc: '查看订单状态和详情', icon: List, path: '/orders', gradient: 'linear-gradient(135deg, #67c23a, #529b2e)' },
]
</script>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
}

/* 欢迎横幅 */
.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 40px;
  margin-bottom: 28px;
  color: #fff;
}
.welcome-title {
  margin: 0 0 8px;
  font-size: 26px;
  font-weight: 600;
}
.welcome-desc {
  margin: 0;
  font-size: 15px;
  opacity: 0.85;
}

/* 统计卡片 */
.stats-row { margin-bottom: 28px !important; }
.stat-card {
  cursor: pointer;
  border-radius: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
  border: none;
}
.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}
.stat-inner {
  display: flex;
  align-items: center;
  gap: 16px;
}
.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--stat-color);
}
.stat-info { flex: 1; }
.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  line-height: 1.3;
}
.stat-title {
  font-size: 13px;
  color: #909399;
}

/* 快捷操作 */
.action-card {
  border-radius: 12px;
  border: none;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  overflow: hidden;
  margin-bottom: 20px;
}
.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}
.action-inner {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px;
  border-radius: 12px;
  color: #fff;
  min-height: 80px;
}
.action-icon { opacity: 0.9; }
.action-name { font-size: 18px; font-weight: 600; margin-bottom: 4px; }
.action-desc { font-size: 13px; opacity: 0.85; }
</style>
