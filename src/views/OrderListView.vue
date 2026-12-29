<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">我的订单</h2>
        <p class="page-desc">查看和管理您的订单</p>
      </div>
    </div>

    <section ref="results" class="results">
      <div v-if="total > 0" class="summary" aria-live="polite">
        <span>共 {{ total }} 笔</span>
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
          @pay="handlePay"
          @cancel="handleCancel"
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
  try {
    await store.fetchMyOrders({ page: page.value, size: size.value })
  } catch {
    error.value = '加载订单列表失败'
  }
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

onMounted(loadData)
</script>

<style scoped>
.results { scroll-margin-top: 72px; }
.summary { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; font-size: 14px; color: var(--ink); }
.table-card { border-radius: 16px; border: 1px solid var(--line); background: var(--paper); }
@media (max-width: 768px) {
  .page-container { background: var(--surface); }
  .table-card.has-orders { border: 0; background: transparent; border-radius: 0; overflow: visible; --el-card-padding: 0px; }
}
.pagination-wrap { margin-top: 20px; display: flex; justify-content: center; }
</style>
