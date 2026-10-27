<template>
  <div class="page-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="page-header-content">
        <h2 class="page-title">商品列表</h2>
        <p class="page-desc">浏览全部可选商品</p>
      </div>
    </div>

    <LoadingState v-if="store.loading && !store.productList.length" />
    <ErrorState v-else-if="error" :message="error" @retry="loadData" />
    <EmptyState v-else-if="!store.productList.length" message="暂无商品" />

    <!-- 商品网格 -->
    <div v-else class="product-grid">
      <el-row :gutter="24">
        <el-col
          v-for="item in store.productList"
          :key="item.product_id"
          :xs="24" :sm="12" :md="8" :lg="6"
          style="margin-bottom:24px"
        >
          <el-card shadow="hover" class="product-card" @click="$router.push(`/products/${item.product_id}`)">
            <div class="product-image">
              <el-icon :size="48" color="#c0c4cc"><Goods /></el-icon>
            </div>
            <div class="product-body">
              <h3 class="product-name">{{ item.name }}</h3>
              <p class="product-desc">{{ item.description || '暂无描述' }}</p>
              <div class="product-meta">
                <span class="product-price">¥{{ formatPrice(item.price) }}</span>
                <span class="product-stock">库存 {{ item.stock }}</span>
              </div>
            </div>
            <div class="product-footer">
              <el-button size="small" round @click.stop="$router.push(`/products/${item.product_id}`)">查看详情</el-button>
              <el-button
                v-if="authStore.isAdmin"
                size="small"
                type="primary"
                round
                @click.stop="$router.push(`/products/${item.product_id}/edit`)"
              >编辑</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 分页 -->
      <div class="pagination-wrap" v-if="total > 0">
        <el-pagination
          v-model:current-page="page"
          :page-size="size"
          :total="total"
          layout="prev, pager, next"
          @current-change="loadData"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useProductStore } from '../stores/useProductStore'
import { useAuthStore } from '../stores/useAuthStore'
import { Goods } from '@element-plus/icons-vue'
import { formatPrice } from '../utils/format'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'
import EmptyState from '../components/common/EmptyState.vue'

const store = useProductStore()
const authStore = useAuthStore()

const page = ref(1)
const size = ref(12)
const error = ref('')
const total = computed(() => store.total)

async function loadData() {
  error.value = ''
  try {
    await store.fetchProducts({ page: page.value, size: size.value })
  } catch {
    error.value = '加载商品列表失败'
  }
}

onMounted(loadData)
</script>

<style scoped>
.product-grid { max-width: 1400px; margin: 0 auto; }
.product-card {
  border-radius: 12px;
  border: none;
  cursor: pointer;
  transition: transform 0.25s, box-shadow 0.25s;
  overflow: hidden;
}
.product-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.12);
}
.product-image {
  height: 160px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.product-body { padding: 16px 0 12px; }
.product-name {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.product-desc {
  margin: 0 0 12px;
  font-size: 13px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.product-price { font-size: 20px; font-weight: 700; color: #f56c6c; }
.product-stock { font-size: 13px; color: #909399; }
.product-footer {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}
.pagination-wrap { margin-top: 8px; display: flex; justify-content: center; }
</style>
