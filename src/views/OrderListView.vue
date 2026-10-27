<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">我的订单</h2>
        <p class="page-desc">查看和管理您的订单</p>
      </div>
    </div>

    <el-card shadow="never" class="table-card">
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
          layout="prev, pager, next"
          @current-change="loadData"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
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
.table-card { border-radius: 12px; border: none; }
.pagination-wrap { margin-top: 20px; display: flex; justify-content: center; }
</style>
