<template>
  <div class="page-container">
    <section class="hero landscape">
      <p>欢迎回来，{{ auth.username }}</p>
      <h1>好物，恰逢其时。</h1>
      <RouterLink to="/seckill/active">探索限时秒杀 <el-icon><Right /></el-icon></RouterLink>
    </section>
    <section>
      <header>
        <h2>限时秒杀</h2>
        <RouterLink to="/seckill/active">全部活动 <el-icon><ArrowRight /></el-icon></RouterLink>
      </header>
      <ActiveDeals preview />
    </section>
    <section>
      <header>
        <h2>最新上架</h2>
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
import { ArrowRight, Right } from '@element-plus/icons-vue'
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
  min-height: clamp(400px, 60svh, 680px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  border-radius: 18px;
  padding: clamp(26px, 5vw, 72px);
}
.hero p { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
h1 { font: 500 clamp(28px, 6vw, 82px)/1.25 var(--display); margin: 14px 0 30px; letter-spacing: -.04em; }
a { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
.hero a { border-radius: 40px; background: var(--sun); padding: 15px 26px; font-weight: 600; }
.hero a:hover { background: #ffac64; }
header { display: flex; justify-content: space-between; align-items: center; margin: 60px 0 22px; }
h2 { font: 600 clamp(25px, 3vw, 36px)/1.3 var(--display); }
header a { font-size: 14px; min-height: 44px; }
header a:hover { text-decoration: underline; text-underline-offset: 5px; }
@media (max-width: 650px) {
  .hero { min-height: 380px; background-position: 65% center; padding: 22px 18px 34px; }
  h1 { font-size: 8.5vw; }
  header { margin: 30px 0 12px; }
}
</style>
