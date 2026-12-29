<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">全部秒杀活动</h2>
        <p class="page-desc">管理所有秒杀活动</p>
      </div>
      <el-button type="primary" round @click="$router.push('/seckill/create')">
        <el-icon><Plus /></el-icon> 创建秒杀
      </el-button>
    </div>

    <el-card shadow="never" class="table-card">
      <LoadingState v-if="loading && !list.length" />
      <ErrorState v-else-if="error" :message="error" @retry="loadData" />
      <EmptyState v-else-if="!list.length" message="暂无秒杀活动" />

      <el-table v-else :data="list" stripe style="width:100%">
        <el-table-column prop="seckill_id" label="ID" width="80" />
        <el-table-column prop="name" label="名称" min-width="160" />
        <el-table-column prop="price" label="秒杀价" width="120">
          <template #default="{ row }">
            <span style="color:var(--el-color-danger);font-weight:bold">¥{{ formatPrice(row.price) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="实时库存" width="110" />
        <el-table-column prop="start_time" label="开始时间" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.start_time) }}</template>
        </el-table-column>
        <el-table-column prop="end_time" label="结束时间" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.end_time) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button size="small" round type="danger" @click="$router.push(`/seckill/${row.seckill_id}`)">
              查看
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ElTable, ElTableColumn } from 'element-plus'
import { ref, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { seckillAPI } from '../api/seckill'
import { formatDateTime, formatPrice } from '../utils/format'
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
    const data = await seckillAPI.getAllList({ page: 1, size: 100 })
    list.value = toList(data)
  } catch {
    error.value = '加载秒杀列表失败'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.table-card { border-radius: 12px; border: none; }
</style>
