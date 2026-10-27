<template>
  <el-table :data="orders" stripe style="width:100%" v-loading="loading" empty-text="暂无订单">
    <el-table-column prop="order_id" label="订单 ID" min-width="180">
      <template #default="{ row }">
        <span class="mono-text">{{ row.order_id }}</span>
      </template>
    </el-table-column>
    <el-table-column v-if="showUserId" prop="user_id" label="用户 ID" width="100" />
    <el-table-column label="金额" width="120">
      <template #default="{ row }">
        <span class="amount-text">¥{{ formatPrice(row.amount) }}</span>
      </template>
    </el-table-column>
    <el-table-column label="状态" width="110">
      <template #default="{ row }">
        <el-tag :type="statusTag(row.status)" effect="dark" round>
          {{ statusLabel(row.status) }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="created_at" label="创建时间" min-width="170">
      <template #default="{ row }">{{ formatDateTime(row.created_at) }}</template>
    </el-table-column>
    <el-table-column label="操作" width="260" fixed="right">
      <template #default="{ row }">
        <el-button size="small" round @click="router.push(`/orders/${row.order_id}`)">详情</el-button>
        <el-button
          v-if="row.status === 0"
          size="small"
          type="success"
          round
          @click="$emit('pay', row)"
        >支付</el-button>
        <el-button
          v-if="row.status === 0"
          size="small"
          type="warning"
          round
          @click="$emit('cancel', row)"
        >取消</el-button>
        <el-button
          v-if="row.status === 1 && isAdmin"
          size="small"
          type="danger"
          round
          @click="$emit('refund', row)"
        >退款</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { formatDateTime, formatPrice } from '../../utils/format'

const router = useRouter()

defineProps({
  orders: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  showUserId: { type: Boolean, default: false },
  isAdmin: { type: Boolean, default: false },
})

defineEmits(['pay', 'cancel', 'refund'])

function statusLabel(status) {
  const map = { '-1': '处理中', 0: '待支付', 1: '已支付', 2: '已取消', 3: '已退款', 4: '建单失败' }
  return map[status] || '未知'
}

function statusTag(status) {
  const map = { '-1': 'primary', 0: 'warning', 1: 'success', 2: 'info', 3: '', 4: 'danger' }
  return map[status] || 'info'
}
</script>

<style scoped>
.mono-text { font-family: monospace; font-size: 13px; }
.amount-text { font-weight: 700; color: #f56c6c; }
</style>
