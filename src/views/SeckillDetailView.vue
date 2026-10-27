<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <el-button class="back-btn" text @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <h2 class="page-title">秒杀详情</h2>
      </div>
    </div>

    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="loadData" />

    <div v-else-if="seckill" class="seckill-hero">
      <el-row :gutter="24" justify="center">
        <el-col :xs="24" :md="20" :lg="16">
          <el-card shadow="never" class="hero-card">
            <div class="hero-header">
              <div class="hero-tag">限时秒杀</div>
              <h1 class="hero-title">{{ seckill.name }}</h1>
            </div>
            <div class="hero-price-area">
              <div class="hero-price-label">秒杀价</div>
              <div class="hero-price">¥{{ formatPrice(seckill.price) }}</div>
            </div>
            <div class="hero-progress">
              <el-progress
                :percentage="stockPercent"
                :stroke-width="10"
                :color="seckill.stock > 10 ? '#f56c6c' : '#e6a23c'"
                :format="() => ''"
              />
              <div class="hero-progress-text">
                已抢 {{ seckill.initial_stock - seckill.stock }} / {{ seckill.initial_stock }} 件
              </div>
            </div>
            <el-divider />
            <el-row :gutter="16" class="hero-meta">
              <el-col :span="8"><div class="meta-label">剩余库存</div><div class="meta-value" :class="{ warn: seckill.stock <= 10 }">{{ seckill.stock }} 件</div></el-col>
              <el-col :span="8"><div class="meta-label">开始时间</div><div class="meta-value">{{ formatTime(seckill.start_time) }}</div></el-col>
              <el-col :span="8"><div class="meta-label">结束时间</div><div class="meta-value">{{ formatTime(seckill.end_time) }}</div></el-col>
            </el-row>
            <el-divider />
            <div style="text-align:center; padding: 12px 0">
              <PurchaseButton :seckill="seckill" />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { seckillAPI } from '../api/seckill'
import { formatDateTime, formatPrice } from '../utils/format'
import PurchaseButton from '../components/seckill/PurchaseButton.vue'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'

const route = useRoute()
const seckill = ref(null)
const loading = ref(false)
const error = ref('')

const stockPercent = computed(() => {
  const initial = seckill.value?.initial_stock || seckill.value?.stock || 0
  if (!initial) return 0
  return Math.min(100, Math.max(0, (seckill.value.stock / initial) * 100))
})

function formatTime(t) {
  return formatDateTime(t)
}

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    seckill.value = await seckillAPI.getDetail(route.params.id)
  } catch {
    error.value = '加载秒杀详情失败'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.hero-card {
  border-radius: 20px;
  border: 2px solid #fef0f0;
  padding: 12px;
}
.hero-header { text-align: center; margin-bottom: 20px; }
.hero-tag {
  display: inline-block;
  background: linear-gradient(135deg, #f56c6c, #e04040);
  color: #fff;
  padding: 4px 20px;
  border-radius: 20px;
  font-size: 13px;
  margin-bottom: 12px;
}
.hero-title { margin: 0; font-size: 28px; font-weight: 700; color: #303133; }
.hero-price-area { text-align: center; padding: 16px 0; }
.hero-price-label { font-size: 14px; color: #909399; margin-bottom: 4px; }
.hero-price { font-size: 52px; font-weight: 800; color: #f56c6c; letter-spacing: -2px; }
.hero-progress { padding: 0 8px 8px; }
.hero-progress-text { margin-top: 8px; text-align: center; font-size: 13px; color: #909399; }
.hero-meta { text-align: center; }
.meta-label { font-size: 13px; color: #909399; margin-bottom: 6px; }
.meta-value { font-size: 16px; font-weight: 600; color: #303133; }
.meta-value.warn { color: #f56c6c; }
</style>
