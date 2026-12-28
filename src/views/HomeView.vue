<template>
  <div class="page-container">
    <section class="hero">
      <div>
        <p>欢迎回来，{{ auth.username }}</p>
        <h1>限时秒杀，<strong>快人一步</strong></h1>
        <RouterLink to="/seckill/active">进入秒杀专区 <el-icon><Right /></el-icon></RouterLink>
      </div>
      <img src="/flash-bag.svg" alt="" />
    </section>
    <section>
      <header>
        <h2><el-icon class="flash"><Lightning /></el-icon>限时秒杀</h2>
        <RouterLink to="/seckill/active">全部活动 <el-icon><ArrowRight /></el-icon></RouterLink>
      </header>
      <ActiveDeals preview />
    </section>
    <section>
      <header>
        <h2><el-icon><Goods /></el-icon>最新上架</h2>
        <RouterLink to="/products">全部商品 <el-icon><ArrowRight /></el-icon></RouterLink>
      </header>
      <LoadingState v-if="loading" :rows="3" />
      <ErrorState v-else-if="error" :message="error" @retry="loadProducts" />
      <EmptyState v-else-if="!products.length" message="暂无商品" />
      <ProductGrid v-else :products="products" />
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ArrowRight, Right, Goods, Lightning } from '@element-plus/icons-vue'
import { useAuthStore } from '../stores/useAuthStore'
import { productAPI } from '../api/product'
import { toList } from '../utils/pagination'
import ProductGrid from '../components/product/ProductGrid.vue'
import ActiveDeals from '../components/seckill/ActiveDeals.vue'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'
import EmptyState from '../components/common/EmptyState.vue'

const auth = useAuthStore()
const products = ref([])
const loading = ref(true)
const error = ref('')

async function loadProducts() {
  loading.value = true
  error.value = ''
  try {
    products.value = toList(await productAPI.getList({ page: 1, size: 4 }))
  } catch {
    error.value = '加载商品失败'
  } finally {
    loading.value = false
  }
}
onMounted(loadProducts)
</script>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 38px 6%;
  border-radius: 22px;
  background: radial-gradient(ellipse at 75% 70%, #958dff, transparent 46%), linear-gradient(110deg, #4334cd, #654ff3);
  color: white;
}
.hero img { position: absolute; right: 6%; top: 3%; width: 37%; height: 95%; object-fit: contain; }
.hero p { max-width: 54%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #eeecff; }
h1 { font-size: clamp(28px, 3.4vw, 44px); margin: 10px 0 24px; }
strong { color: #ffed79; }
a, h2, header { display: flex; align-items: center; }
a { text-decoration: none; font-size: 14px; gap: 5px; color: var(--muted); min-height: 40px; }
a:hover { color: var(--el-color-primary); }
.hero a { background: white; width: fit-content; border-radius: 24px; padding: 0 21px; font-weight: 600; color: #4334cd; gap: 10px; }
.hero a:hover { background: #ffed79; }
header { margin: 26px 0 14px; justify-content: space-between; }
h2 { font-size: 22px; gap: 8px; }
h2 .el-icon { color: var(--el-color-primary); }
h2 .flash { color: #df394e; }
@media (max-width: 650px) {
  .hero { padding: 24px 5%; border-radius: 16px; }
  .hero p { font-size: 13px; }
  .hero img { width: 45%; right: -2%; }
  h1 { font-size: clamp(17px, 4.5vw, 26px); margin: 10px 0 18px; }
  .hero a { padding: 0 14px; font-size: 13px; }
  header { margin: 16px 0 8px; }
  h2 { font-size: 18px; }
}
</style>
