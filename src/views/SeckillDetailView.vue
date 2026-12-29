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
      <el-row justify="center">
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
            <div v-if="progress" class="hero-progress">
              <el-progress
                :percentage="progress.percent"
                aria-label="已抢比例"
                :stroke-width="10"
                :color="seckill.stock > 10 ? 'var(--el-color-danger)' : 'var(--sun)'"
                :show-text="false"
              />
              <div class="hero-progress-text">
                已抢 {{ progress.sold }} 件 / 共 {{ progress.total }} 件
              </div>
            </div>
            <el-divider />
            <el-row :gutter="16" class="hero-meta">
              <el-col :xs="24" :sm="8" class="meta-item">
                <div class="meta-label">剩余库存</div>
                <div class="meta-value" :class="{ warn: remaining != null && remaining <= 10 }">
                  {{ remaining == null ? '—' : remaining + ' 件' }}
                </div>
              </el-col>
              <el-col :xs="24" :sm="8" class="meta-item">
                <div class="meta-label">开始时间</div>
                <div class="meta-value">{{ formatDateTime(seckill.start_time) }}</div>
              </el-col>
              <el-col :xs="24" :sm="8" class="meta-item">
                <div class="meta-label">结束时间</div>
                <div class="meta-value">{{ formatDateTime(seckill.end_time) }}</div>
              </el-col>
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

function stockCount(value) {
  if (value == null || String(value).trim() === '') return null
  const count = Number(value)
  return Number.isSafeInteger(count) && count >= 0 ? count : null
}

const remaining = computed(() => stockCount(seckill.value?.stock))
const progress = computed(() => {
  const total = stockCount(seckill.value?.initial_stock)
  if (!total || remaining.value == null || remaining.value > total) return null
  const sold = total - remaining.value
  return { sold, total, percent: (sold / total) * 100 }
})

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
  border: 1px solid var(--line);
  padding: 12px;
}
.hero-header { text-align: center; margin-bottom: 20px; }
.hero-tag {
  display: inline-block;
  background: var(--el-color-primary);
  color: #fff;
  padding: 4px 20px;
  border-radius: 20px;
  font-size: 13px;
  margin-bottom: 12px;
}
.hero-title {
  font-family: var(--display);
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.4;
  overflow-wrap: anywhere;
  color: var(--ink);
}
.hero-price-area { text-align: center; padding: 16px 0; }
.hero-price-label { font-size: 14px; color: var(--muted); margin-bottom: 4px; }
.hero-price { font-size: 52px; font-weight: 800; color: var(--el-color-danger); letter-spacing: -2px; }
.hero-progress { padding: 0 8px 8px; }
.hero-card :deep(.el-button) { width: min(100%, 300px); height: 46px; font-weight: 600; font-size: 16px; }
.hero-progress-text { margin-top: 8px; text-align: center; font-size: 13px; color: var(--muted); }
.hero-meta { text-align: center; }
.meta-label { font-size: 13px; color: var(--muted); margin-bottom: 6px; }
.meta-value {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
  word-break: keep-all;
  color: var(--ink);
}
.meta-value.warn { color: var(--el-color-danger); }

@media (max-width: 767px) {
  .hero-card { padding: 0; --el-card-padding: 16px; }
  .hero-header { margin-bottom: 8px; }
  .hero-title {
  font-family: var(--display); font-size: 22px; }
  .hero-price { font-size: clamp(28px, 9vw, 40px); }
  .hero-progress { padding: 0; }
  .hero-meta { row-gap: 14px; }
  .meta-item {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px 12px;
  }
  .meta-label { margin-bottom: 0; font-size: 14px; color: var(--muted); }
  .meta-value { margin-left: auto; font-size: 15px; text-align: right; }
}
</style>
