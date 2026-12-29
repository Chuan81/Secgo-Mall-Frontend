<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <el-button class="back-btn" text @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <h2 class="page-title">订单详情</h2>
      </div>
    </div>

    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="loadData" />

    <div v-else-if="order" class="detail-wrap">
      <el-row :gutter="16">
        <el-col :xs="24" :md="16">
          <el-card shadow="never" class="detail-card">
            <template #header>
              <div class="card-title-wrap">
                <span>订单信息</span>
                <el-tag :type="statusTag" size="large" effect="dark">{{ statusLabel }}</el-tag>
              </div>
            </template>

            <el-alert
              v-if="order.status === -1"
              type="info"
              :closable="false"
              show-icon
              title="订单正在处理中"
              description="系统正在异步创建订单，页面会自动刷新。"
            />
            <el-alert
              v-else-if="order.status === 4"
              type="error"
              :closable="false"
              show-icon
              title="建单失败"
              description="库存或服务异常导致订单未能创建，请返回重新抢购。"
            />

            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">订单 ID</div>
                <div class="info-value mono">{{ order.order_id }}</div>
              </div>
              <template v-if="hasDetails">
                <div class="info-item">
                  <div class="info-label">用户 ID</div>
                  <div class="info-value">{{ order.user_id }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">商品 ID</div>
                  <div class="info-value">{{ order.product_id }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">秒杀活动 ID</div>
                  <div class="info-value">{{ order.seckill_id }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">订单金额</div>
                  <div class="info-value amount">¥{{ formatPrice(order.amount) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">创建时间</div>
                  <div class="info-value">{{ formatDateTime(order.created_at) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">支付截止</div>
                  <div class="info-value">{{ formatDateTime(order.expire_at) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">支付时间</div>
                  <div class="info-value">{{ formatDateTime(order.paid_at) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">更新时间</div>
                  <div class="info-value">{{ formatDateTime(order.updated_at) }}</div>
                </div>
              </template>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="8">
          <el-card shadow="never" class="detail-card">
            <template #header>操作</template>
            <div class="action-area">
              <el-button v-if="canPayOrCancel" type="success" round size="large" style="width:100%" @click="handlePay">
                模拟支付
              </el-button>
              <el-button v-if="canPayOrCancel" type="warning" round style="width:100%" @click="handleCancel">
                取消订单
              </el-button>
              <div v-if="!canPayOrCancel" class="status-hint">
                <el-icon :size="48" color="#c0c4cc"><InfoFilled /></el-icon>
                <p v-if="order.status === 0">仅下单用户可支付或取消订单</p>
                <p v-else-if="order.status === -1">订单处理中，请稍候</p>
                <p v-else-if="order.status === 4">建单失败，无需支付</p>
                <p v-else>该订单{{ statusLabel }}，无需操作</p>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, InfoFilled } from '@element-plus/icons-vue'
import { orderAPI } from '../api/order'
import { useAuthStore } from '../stores/useAuthStore'
import { formatDateTime, formatPrice } from '../utils/format'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'

const route = useRoute()
const order = ref(null)
const auth = useAuthStore()
const canPayOrCancel = computed(() => order.value?.status === 0 && order.value.user_id === auth.uid)
const loading = ref(false)
const error = ref('')

const POLL_INTERVAL = 1000
const POLL_MAX = 10
const pollAttempts = ref(0)
let pollTimer = null
let disposed = false

const hasDetails = computed(() => order.value?.status !== -1)

const statusLabel = computed(() => {
  const map = { '-1': '处理中', 0: '待支付', 1: '已支付', 2: '已取消', 3: '已退款', 4: '建单失败' }
  return map[order.value?.status] || '未知'
})

const statusTag = computed(() => {
  const map = { '-1': 'primary', 0: 'warning', 1: 'success', 2: 'info', 3: '', 4: 'danger' }
  return map[order.value?.status] || 'info'
})

function stopPolling() {
  if (pollTimer) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
}

function schedulePoll() {
  stopPolling()
  if (disposed || order.value?.status !== -1 || pollAttempts.value >= POLL_MAX) return
  pollTimer = setTimeout(async () => {
    pollAttempts.value += 1
    await loadData(true)
  }, POLL_INTERVAL)
}

async function loadData(silent = false) {
  if (!silent) {
    loading.value = true
    error.value = ''
    pollAttempts.value = 0
  }
  try {
    order.value = await orderAPI.getDetail(route.params.id)
  } catch {
    if (!silent) error.value = '加载订单详情失败'
  } finally {
    if (!silent) loading.value = false
    if (!error.value) schedulePoll()
  }
}

async function handlePay() {
  try {
    await orderAPI.payCallback({ order_id: String(order.value.order_id) })
    ElMessage.success('支付成功')
    await loadData()
  } catch {}
}

async function handleCancel() {
  try {
    await ElMessageBox.confirm('确定取消该订单？', '提示')
    await orderAPI.cancel({ order_id: String(order.value.order_id) })
    ElMessage.success('已取消')
    await loadData()
  } catch {}
}

onMounted(loadData)
onUnmounted(() => {
  disposed = true
  stopPolling()
})
</script>

<style scoped>
.detail-wrap { max-width: 1000px; margin: 0 auto; }
.detail-card { border-radius: 12px; border: none; margin-bottom: 24px; }
.card-title-wrap { display: flex; justify-content: space-between; align-items: center; }
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.info-item { padding: 14px 0; border-bottom: 1px solid var(--line); }
.info-label { font-size: 13px; color: var(--muted); margin-bottom: 4px; }
.info-value { font-size: 15px; color: var(--ink); overflow-wrap: anywhere; }
.info-value.mono { font-family: monospace; font-size: 14px; }
.info-value.amount { font-size: 18px; font-weight: 700; color: var(--el-color-danger); }
.action-area { display: flex; flex-direction: column; gap: 12px; }
.status-hint { text-align: center; padding: 20px 0; color: var(--muted); }
.status-hint p { margin: 8px 0 0; font-size: 14px; }
.action-area .el-button { margin-left: 0; }

@media (max-width: 520px) {
  .info-grid { grid-template-columns: minmax(0, 1fr); }
  .info-item { display: flex; justify-content: space-between; gap: 10px; }
  .info-label { flex-shrink: 0; }
  .info-value { text-align: right; }
}
</style>
