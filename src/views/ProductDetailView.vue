<template>
  <div class="page-container" :aria-busy="loading">
    <header class="page-header">
      <div class="page-header-content">
        <el-button class="back-btn" text @click="goBack">
          <el-icon aria-hidden="true"><ArrowLeft /></el-icon> 返回
        </el-button>
        <h2 class="page-title">商品详情</h2>
      </div>
    </header>

    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="loadData" />

    <article v-else-if="product" class="detail-wrap">
      <ProductArtwork :id="product.product_id ?? product.id" class="detail-image" />
      <div class="info-card">
        <h3 class="info-title">{{ product.name }}</h3>
        <div class="info-price"><small>¥</small>{{ formatPrice(product.price) }}</div>
        <dl class="info-list">
          <dt>商品 ID</dt>
          <dd>{{ product.product_id ?? product.id }}</dd>
          <dt>库存</dt>
          <dd>{{ product.stock <= 0 ? '暂时缺货' : product.stock }}</dd>
          <dt>创建时间</dt>
          <dd>{{ formatDateTime(product.created_at) }}</dd>
        </dl>
        <h4>商品描述</h4>
        <p>{{ product.description || '暂无描述' }}</p>
      </div>
    </article>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductArtwork from '../components/product/ProductArtwork.vue'
import { ArrowLeft } from '@element-plus/icons-vue'
import { formatDateTime, formatPrice } from '../utils/format'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'
import { productAPI } from '../api/product'

const route = useRoute()
const router = useRouter()
const product = ref(null)
const loading = ref(false)
const error = ref('')
let requestId = 0

function goBack() {
  if (router.options.history.state.back) router.back()
  else router.replace({ name: 'ProductList' })
}

async function loadData() {
  const current = ++requestId
  loading.value = true
  error.value = ''
  try {
    const data = await productAPI.getDetail(route.params.id)
    if (current !== requestId) return
    product.value = data
    if (!data) error.value = '未找到该商品'
  } catch {
    if (current === requestId) error.value = '加载商品详情失败'
  } finally {
    if (current === requestId) loading.value = false
  }
}

watch(() => route.params.id, id => {
  if (id && route.name === 'ProductDetail') loadData()
}, { immediate: true })
</script>

<style scoped>
.back-btn { min-height: 44px; }
.detail-wrap {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 22px;
  overflow-wrap: anywhere;
}
.detail-image { height: 100%; max-height: 460px; border-radius: 16px; }
.info-card {
  padding: clamp(18px, 3vw, 32px);
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 16px;
  font-size: 14px;
}
.info-title { font-family: var(--display); margin-bottom: 12px; font-size: clamp(20px, 3vw, 26px); }
.info-price { font-size: 32px; font-weight: 700; color: var(--el-color-primary); }
.info-price small { font-size: 20px; margin-right: 3px; }
.info-list {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 16px;
  margin: 22px 0;
  padding: 20px 0;
  border-block: 1px solid var(--line);
}
dt { color: var(--muted); }
dd { text-align: right; font-variant-numeric: tabular-nums; }
p { white-space: pre-wrap; margin-top: 8px; color: var(--el-text-color-regular); line-height: 1.75; }
@media (max-width: 760px) {
  .detail-wrap { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .detail-image { height: auto; max-height: 210px; }
  .info-price { font-size: 28px; }
}
</style>
