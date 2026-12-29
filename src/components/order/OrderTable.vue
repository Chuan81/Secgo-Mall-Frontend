<template>
  <div v-if="compact" class="order-list" v-loading="loading">
    <article v-for="row in orders" :key="row.order_id" class="order">
      <header>
        <span class="amount-text">¥{{ formatPrice(row.amount) }}</span>
        <el-tag :type="statusTag(row.status)" round>{{ statusLabel(row.status) }}</el-tag>
      </header>
      <dl>
        <dt>订单号</dt>
        <dd class="mono-text">{{ row.order_id }}</dd>
        <template v-if="showUserId">
          <dt>用户 ID</dt>
          <dd>{{ row.user_id }}</dd>
        </template>
        <dt>创建时间</dt>
        <dd>{{ formatDateTime(row.created_at) }}</dd>
      </dl>
      <footer>
        <el-button round @click="router.push(`/orders/${row.order_id}`)">详情</el-button>
        <template v-if="canPayOrCancel(row)">
          <el-button round @click="$emit('cancel', row)">取消</el-button>
          <el-button round type="primary" @click="$emit('pay', row)">支付</el-button>
        </template>
        <el-button v-if="row.status === 1 && isAdmin" round type="danger" plain @click="$emit('refund', row)">退款</el-button>
      </footer>
    </article>
  </div>
  <el-table v-else :data="orders" stripe style="width:100%" v-loading="loading" empty-text="暂无订单">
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
          v-if="canPayOrCancel(row)"
          size="small"
          type="success"
          round
          @click="$emit('pay', row)"
        >支付</el-button>
        <el-button
          v-if="canPayOrCancel(row)"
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
import { ElTable, ElTableColumn } from 'element-plus'
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/useAuthStore'
import { formatDateTime, formatPrice } from '../../utils/format'

const router = useRouter()
const auth = useAuthStore()
const narrow = globalThis.matchMedia?.('(max-width: 768px)')
const compact = ref(narrow?.matches ?? false)
function updateLayout(event) {
  compact.value = event.matches
}
onMounted(() => narrow?.addEventListener('change', updateLayout))
onUnmounted(() => narrow?.removeEventListener('change', updateLayout))

function canPayOrCancel(row) {
  return row.status === 0 && row.user_id === auth.uid
}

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
.mono-text { font-family: monospace; font-size: 13px; overflow-wrap: anywhere; user-select: all; }
.amount-text { font-weight: 700; color: var(--el-color-danger); }
.order-list { display: grid; gap: 12px; }
.order {
  min-width: 0;
  padding: 14px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 16px;
  color: var(--ink);
  overflow-wrap: anywhere;
}
.order header, .order footer { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.order header { justify-content: space-between; }
.order .amount-text { color: var(--el-color-primary); font-size: 20px; }
.order dl {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 6px 12px;
  margin: 12px 0;
  font-size: 14px;
  line-height: 1.5;
}
.order dt { color: #60657b; }
.order dd { margin: 0; }
.order .mono-text { font-size: 14px; }
.order footer { border-top: 1px solid var(--line); padding-top: 12px; }
.order footer .el-button { flex: 1 0 60px; height: 44px; margin: 0; padding: 0 8px; }
</style>
