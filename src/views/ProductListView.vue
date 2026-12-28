<template>
  <div class="page-container catalog" :aria-busy="store.loading">
    <header class="page-header">
      <div class="page-header-content">
        <h2 ref="title" class="page-title" tabindex="-1">商品列表</h2>
        <p class="page-desc" role="status">
          {{ store.loading ? '正在加载商品…' : error ? '商品暂不可用' : `共 ${store.total} 件商品` }}
        </p>
      </div>
    </header>

    <LoadingState v-if="store.loading" />
    <ErrorState v-else-if="error" :message="error" @retry="loadData" />
    <EmptyState v-else-if="!store.productList.length" message="暂无商品" />

    <ProductGrid v-else :products="store.productList" />

    <div v-if="ready && !error && store.total > size" class="pagination-wrap">
      <el-pagination
        :current-page="page"
        :page-size="size"
        :pager-count="5"
        :total="store.total"
        layout="prev, pager, next"
        @current-change="changePage"
      />
    </div>
  </div>
</template>

<script setup>
import { ElPagination } from 'element-plus'
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductStore } from '../stores/useProductStore'
import ProductGrid from '../components/product/ProductGrid.vue'
import LoadingState from '../components/common/LoadingState.vue'
import ErrorState from '../components/common/ErrorState.vue'
import EmptyState from '../components/common/EmptyState.vue'

const store = useProductStore()
const route = useRoute()
const router = useRouter()
const size = 12
const error = ref('')
const title = ref(null)
const ready = ref(false)

// 返回列表时恢复浏览页码。
const page = computed(() => {
  const value = Number(route.query.page)
  return Number.isSafeInteger(value) && value > 0 ? value : 1
})

function changePage(value) {
  router.replace({ query: { ...route.query, page: value === 1 ? undefined : value } })
}

async function loadData() {
  error.value = ''
  try {
    const requested = page.value
    const data = await store.fetchProducts({ page: requested, size })
    if (!data || route.name !== 'ProductList' || requested !== page.value) return
    const last = Math.max(1, Math.ceil(store.total / size))
    if (requested > last) return changePage(last)
    ready.value = true
  } catch {
    error.value = '加载商品列表失败'
  }
}

watch(page, (_, previous) => {
  if (route.name !== 'ProductList') return
  if (previous !== undefined) {
    title.value?.focus({ preventScroll: true })
    title.value?.scrollIntoView({ block: 'start' })
  }
  loadData()
}, { immediate: true })
</script>

<style scoped>
.page-title { scroll-margin-top: 96px; }
.pagination-wrap { margin-top: 24px; display: flex; justify-content: center; }
</style>
