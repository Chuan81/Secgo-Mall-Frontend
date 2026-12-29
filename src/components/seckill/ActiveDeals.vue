<template>
  <LoadingState v-if="loading" :rows="2" />
  <ErrorState v-else-if="error" :message="error" @retry="loadData" />
  <div v-else-if="!list.length" class="empty">
    暂无进行中的活动
    <el-button text type="primary" @click="loadData">刷新</el-button>
  </div>
  <div v-else class="deals">
    <article v-for="item in list" :key="item.seckill_id" class="deal">
      <p class="time">
        <el-icon><Clock /></el-icon>
        {{ formatDateTime(item.end_time) }} 结束
      </p>
      <h3 :title="item.name">{{ item.name }}</h3>
      <div class="stock">
        <span>剩余 {{ item.stock }} 件</span>
        <progress v-if="item.initial_stock > 0" :max="item.initial_stock" :value="item.stock" aria-label="剩余库存" />
      </div>
      <footer>
        <strong><small>¥</small>{{ formatPrice(item.price) }}</strong>
        <el-button
          v-if="item.stock > 0 && statusOf(item) === SECKILL_STATUS.ACTIVE"
          type="danger" round @click="$router.push('/seckill/' + item.seckill_id)"
        >立即抢购</el-button>
        <el-button v-else round disabled>
          {{ item.stock <= 0 ? '已抢完' : SECKILL_STATUS_MAP[statusOf(item)].label }}
        </el-button>
      </footer>
    </article>
  </div>
  <div v-if="!preview && total > size" class="pagination-wrap">
    <el-pagination
      v-model:current-page="page" :page-size="size" :total="total" :disabled="loading"
      :pager-count="5" layout="prev, pager, next" @current-change="loadData"
    />
  </div>
</template>

<script setup>
import { ElPagination } from 'element-plus'
import { ref, onMounted } from 'vue'
import { Clock } from '@element-plus/icons-vue'
import { seckillAPI } from '../../api/seckill'
import { formatDateTime, formatPrice } from '../../utils/format'
import { toList, toTotal } from '../../utils/pagination'
import { SECKILL_STATUS, SECKILL_STATUS_MAP } from '../../utils/constants'
import { useSeckillStatus } from '../../utils/useSeckillStatus'
import LoadingState from '../common/LoadingState.vue'
import ErrorState from '../common/ErrorState.vue'

const props = defineProps({ preview: Boolean })
const size = props.preview ? 3 : 12
const page = ref(1)
const total = ref(0)
const list = ref([])
const loading = ref(true)
const error = ref('')
const statusOf = useSeckillStatus()

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const data = await seckillAPI.getActiveList({ page: page.value, size })
    list.value = toList(data)
    total.value = toTotal(data)
  } catch {
    error.value = '加载秒杀列表失败'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.deals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.deal, .empty {
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--paper);
  padding: 22px;
}
.empty { text-align: center; font-size: 14px; color: var(--muted); }
.time, .stock, footer { display: flex; align-items: center; gap: 8px; }
.time, .stock { color: var(--muted); font-size: 13px; }
.time .el-icon { color: var(--el-color-danger); font-size: 16px; }
h3 { margin: 14px 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 600 20px var(--display); }
.stock { gap: 14px; }
progress { flex: 1; min-width: 0; height: 6px; appearance: none; border: 0; background: #f6e5cc; border-radius: 8px; overflow: hidden; }
progress::-webkit-progress-bar { background: #f6e5cc; }
progress::-webkit-progress-value { background: #db763e; border-radius: 8px; }
progress::-moz-progress-bar { background: #db763e; }
footer { justify-content: space-between; margin-top: 20px; flex-wrap: wrap; }
footer strong { color: var(--el-color-danger); font-size: 26px; }
footer small { font-size: 16px; margin-right: 2px; }
footer .el-button { min-height: 38px; padding: 0 20px; }
footer .el-button--danger { --el-button-bg-color: var(--el-color-danger); --el-button-border-color: var(--el-color-danger); }
.pagination-wrap { display: flex; justify-content: center; margin-top: 24px; }
@media (max-width: 960px) {
  .deals { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 650px) {
  .deals { grid-template-columns: 1fr; gap: 14px; }
  .deal { padding: 18px; }
}
</style>
