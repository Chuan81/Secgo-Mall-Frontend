<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">订单管理</h2>
        <p class="page-desc">输入用户 ID 查询订单，重置后显示我的订单</p>
      </div>
    </div>

    <!-- 搜索栏 -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" class="search-form" @submit.prevent="searchByUser">
        <el-form-item label="用户 ID">
          <el-input-number v-model="searchUserId" :min="1" placeholder="按用户 ID 查询" controls-position="right" inputmode="numeric" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit" round>查询</el-button>
          <el-button native-type="button" round @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <section ref="results" class="results">
      <div v-if="total > 0" class="summary" aria-live="polite">
        <span>{{ queriedUserId ? '用户 ' + queriedUserId + ' 的订单' : '我的订单' }} · 共 {{ total }} 笔</span>
        <span>第 {{ page }} / {{ Math.ceil(total / size) }} 页</span>
      </div>
      <el-card shadow="never" class="table-card" :class="{ 'has-orders': orders.length && !error }">
        <LoadingState v-if="loading && !orders.length" />
        <ErrorState v-else-if="error" :message="error" @retry="loadData" />
        <EmptyState v-else-if="!orders.length" message="暂无订单" />

        <OrderTable
          v-else
          :orders="orders"
          :loading="loading"
          show-user-id
          is-admin
          @pay="handlePay"
          @cancel="handleCancel"
          @refund="handleRefund"
        />

        <div class="pagination-wrap" v-if="total > 0">
          <el-pagination
            v-model:current-page="page"
            :page-size="size"
            :total="total"
            :pager-count="5"
            layout="prev, pager, next"
            @current-change="changePage"
          />
        </div>
      </el-card>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElPagination, ElMessage, ElMessageBox } from 'element-plus'
import { useOrderStore } from '../stores/useOrderStore'
import { orderAPI } from '../api/order'
import OrderTable from '../components/order/OrderTable.vue'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'
import EmptyState from '../components/common/EmptyState.vue'

const store = useOrderStore()
const page = ref(1)
const size = ref(10)
const error = ref('')
const searchUserId = ref(null)
const queriedUserId = ref(null)
const orders = computed(() => store.orderList)
const total = computed(() => store.total)
const loading = computed(() => store.loading)
const results = ref(null)

function changePage() {
  if (globalThis.matchMedia?.('(max-width: 768px)').matches) {
    results.value?.scrollIntoView({ block: 'start' })
  }
  loadData()
}

async function loadData() {
  error.value = ''
  const params = { page: page.value, size: size.value }
  try {
    if (queriedUserId.value) {
      await store.fetchOrdersByUserId(queriedUserId.value, params)
    } else {
      await store.fetchMyOrders(params)
    }
  } catch {
    error.value = '加载订单列表失败'
  }
}

async function searchByUser() {
  if (!searchUserId.value) return
  queriedUserId.value = searchUserId.value
  page.value = 1
  await loadData()
}

function resetSearch() {
  searchUserId.value = null
  queriedUserId.value = null
  page.value = 1
  loadData()
}

async function handlePay(row) {
  try {
    await orderAPI.payCallback({ order_id: row.order_id })
    ElMessage.success('支付成功')
    loadData()
  } catch {}
}

async function handleCancel(row) {
  try {
    await ElMessageBox.confirm('确定取消该订单？', '提示')
    await store.cancelOrder({ order_id: row.order_id })
    ElMessage.success('已取消')
    loadData()
  } catch {}
}

async function handleRefund(row) {
  try {
    await ElMessageBox.confirm('确定退款该订单？', '提示')
    await store.refundOrder({ order_id: row.order_id })
    ElMessage.success('退款成功')
    loadData()
  } catch {}
}

onMounted(loadData)
</script>

<style scoped>
.search-card { border-radius: 16px; border: 1px solid var(--line); background: var(--paper); margin-bottom: 16px; }
.search-form { display: flex; flex-wrap: wrap; gap: 12px; }
.search-form .el-form-item { margin: 0; }
.results { scroll-margin-top: 72px; }
.summary { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; font-size: 14px; color: var(--ink); }
.table-card { border-radius: 16px; border: 1px solid var(--line); background: var(--paper); }
@media (max-width: 768px) {
  .page-container { background: var(--surface); }
  .search-card { --el-card-padding: 14px; }
  .search-form .el-form-item { display: flex; width: 100%; }
  .search-form :deep(.el-form-item__label) { height: 44px; line-height: 44px; }
  .search-form :deep(.el-form-item__content) { min-width: 0; flex: 1; }
  .search-form .el-input-number { width: 100%; line-height: 42px; }
  .search-form :deep(.el-input) { height: 44px; font-size: 16px; }
  .search-form .el-button { flex: 1; height: 44px; }
  .table-card.has-orders { border: 0; background: transparent; border-radius: 0; overflow: visible; --el-card-padding: 0px; }
}
.pagination-wrap { margin-top: 20px; display: flex; justify-content: center; }
</style>
