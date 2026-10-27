<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">🔥 限时秒杀</h2>
        <p class="page-desc">超值商品限时抢购，手慢无！</p>
      </div>
    </div>

    <LoadingState v-if="loading && !list.length" />
    <ErrorState v-else-if="error" :message="error" @retry="loadData" />
    <EmptyState v-else-if="!list.length" message="暂无秒杀活动" />

    <div v-else class="seckill-grid">
      <el-row :gutter="24">
        <el-col
          v-for="item in list"
          :key="item.seckill_id"
          :xs="24" :sm="12" :lg="8"
          style="margin-bottom:24px"
        >
          <el-card shadow="hover" class="seckill-card">
            <!-- 顶部红色区域 -->
            <div class="seckill-header">
              <div class="seckill-tag">限时秒杀</div>
              <div class="seckill-name">{{ item.name }}</div>
            </div>
            <!-- 价格区 -->
            <div class="seckill-price-area">
              <span class="seckill-price">¥{{ formatPrice(item.price) }}</span>
              <span class="seckill-stock">库存 {{ item.stock }} 件</span>
            </div>
            <!-- 进度条：以活动初始库存为基准 -->
            <div class="seckill-progress">
              <el-progress
                :percentage="stockPercent(item)"
                :stroke-width="8"
                :color="item.stock > 10 ? '#f56c6c' : '#e6a23c'"
                :format="() => ''"
              />
              <span class="seckill-progress-text">{{ item.stock <= 0 ? '已抢完' : `仅剩 ${item.stock} 件` }}</span>
            </div>
            <!-- 按钮 -->
            <div class="seckill-action">
              <el-button
                v-if="item.stock <= 0"
                type="info"
                round
                style="width:100%"
                size="large"
                disabled
              >
                已抢完
              </el-button>
              <el-button
                v-else-if="isUpcoming(item)"
                type="warning"
                round
                style="width:100%"
                size="large"
                disabled
              >
                未开始
              </el-button>
              <el-button
                v-else
                type="danger"
                round
                style="width:100%"
                size="large"
                @click="$router.push(`/seckill/${item.seckill_id}`)"
              >
                立即抢购
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { seckillAPI } from '../api/seckill'
import { formatPrice } from '../utils/format'
import { toList } from '../utils/pagination'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'
import EmptyState from '../components/common/EmptyState.vue'

const list = ref([])
const loading = ref(false)
const error = ref('')

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const data = await seckillAPI.getActiveList({ page: 1, size: 50 })
    list.value = toList(data)
  } catch {
    error.value = '加载秒杀列表失败'
  } finally {
    loading.value = false
  }
}

function initialStock(item) {
  return item.initial_stock > 0 ? item.initial_stock : item.stock
}

function stockPercent(item) {
  const original = initialStock(item)
  if (!original) return 0
  return Math.min(100, Math.max(0, (item.stock / original) * 100))
}

function isUpcoming(item) {
  return Date.now() < new Date(item.start_time).getTime()
}

onMounted(loadData)
</script>

<style scoped>
.seckill-grid { max-width: 1200px; margin: 0 auto; }
.seckill-card {
  border-radius: 16px;
  border: none;
  overflow: hidden;
  transition: transform 0.25s, box-shadow 0.25s;
}
.seckill-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(245,108,108,0.2);
}
.seckill-header {
  background: linear-gradient(135deg, #f56c6c, #e04040);
  margin: -20px -20px 0;
  padding: 24px 20px 20px;
  color: #fff;
  text-align: center;
}
.seckill-tag {
  display: inline-block;
  background: rgba(255,255,255,0.2);
  padding: 2px 14px;
  border-radius: 10px;
  font-size: 12px;
  margin-bottom: 10px;
}
.seckill-name { font-size: 18px; font-weight: 700; }
.seckill-price-area {
  text-align: center;
  padding: 20px 0 12px;
}
.seckill-price { font-size: 36px; font-weight: 800; color: #f56c6c; }
.seckill-stock {
  display: block;
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}
.seckill-progress {
  padding: 0 4px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.seckill-progress :deep(.el-progress) { flex: 1; }
.seckill-progress-text { font-size: 12px; color: #909399; white-space: nowrap; }
.seckill-action { padding-bottom: 4px; }
</style>
