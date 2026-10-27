<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">订单管理</h2>
        <p class="page-desc">管理员查询和管理所有订单</p>
      </div>
    </div>

    <!-- 搜索栏 -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="用户 ID">
          <el-input-number v-model="searchUserId" :min="1" placeholder="按用户ID查询" controls-position="right" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" round @click="searchByUser">查询</el-button>
          <el-button round @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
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
const searchUserId = ref(null)
const orders = computed(() => store.orderList)
const total = computed(() => store.total)
const loading = computed(() => store.loading)

async function loadData() {
  error.value = ''
  if (searchUserId.value) {
    await searchByUser()
  } else {
    try {
      await store.fetchMyOrders({ page: page.value, size: size.value })
    } catch {
      error.value = '加载订单列表失败'
    }
  }
}

async function searchByUser() {
  if (!searchUserId.value) return
  error.value = ''
  try {
    await store.fetchOrdersByUserId(searchUserId.value, { page: page.value, size: size.value })
  } catch {
    error.value = '查询失败'
  }
}

function resetSearch() {
  searchUserId.value = null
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
.search-card { border-radius: 12px; border: none; margin-bottom: 20px; }
.search-form { margin-bottom: -18px; }
.table-card { border-radius: 12px; border: none; }
.pagination-wrap { margin-top: 20px; display: flex; justify-content: center; }
</style>
