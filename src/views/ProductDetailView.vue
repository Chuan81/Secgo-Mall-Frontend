<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <el-button class="back-btn" text @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <h2 class="page-title">商品详情</h2>
      </div>
    </div>

    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="loadData" />

    <div v-else-if="product" class="detail-wrap">
      <el-row :gutter="24">
        <!-- 商品图片 -->
        <el-col :xs="24" :md="10">
          <div class="detail-image">
            <el-icon :size="80" color="#c0c4cc"><Goods /></el-icon>
          </div>
        </el-col>
        <!-- 商品信息 -->
        <el-col :xs="24" :md="14">
          <el-card shadow="never" class="info-card">
            <h2 class="info-title">{{ product.name }}</h2>
            <div class="info-price">¥{{ formatPrice(product.price) }}</div>
            <el-divider />
            <div class="info-row"><span class="label">商品 ID</span><span>{{ product.product_id }}</span></div>
            <div class="info-row"><span class="label">库存</span><span>{{ product.stock }}</span></div>
            <div class="info-row"><span class="label">创建时间</span><span>{{ product.created_at }}</span></div>
            <el-divider />
            <div class="info-desc">
              <div class="label">商品描述</div>
              <p>{{ product.description || '暂无描述' }}</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Goods, ArrowLeft } from '@element-plus/icons-vue'
import { formatPrice } from '../utils/format'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'
import { productAPI } from '../api/product'

const route = useRoute()
const product = ref(null)
const loading = ref(false)
const error = ref('')

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    product.value = await productAPI.getDetail(route.params.id)
  } catch {
    error.value = '加载商品详情失败'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.detail-wrap { max-width: 1000px; margin: 0 auto; }
.detail-image {
  height: 360px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.info-card { border: none; padding: 8px; }
.info-title { margin: 0 0 12px; font-size: 24px; font-weight: 700; color: #303133; }
.info-price { font-size: 32px; font-weight: 700; color: #f56c6c; }
.info-row {
  display: flex; justify-content: space-between; padding: 10px 0;
  font-size: 14px; color: #606266;
}
.info-row .label { color: #909399; }
.info-desc .label { font-size: 14px; color: #909399; margin-bottom: 8px; }
.info-desc p { margin: 0; font-size: 14px; color: #606266; line-height: 1.6; }
</style>
