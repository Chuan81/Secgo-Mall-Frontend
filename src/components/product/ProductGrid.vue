<template>
  <ul class="product-grid">
    <li v-for="item in products" :key="item.product_id ?? item.id" class="product-card">
      <ProductArtwork :id="item.product_id ?? item.id" class="cover" />
      <div class="product-body">
        <h3 class="product-name">{{ item.name }}</h3>
        <p class="product-desc">{{ item.description || '暂无描述' }}</p>
        <div class="product-meta">
          <span class="price"><small>¥</small>{{ formatPrice(item.price) }}</span>
          <span class="stock" :class="{ sold: item.stock <= 0 }">
            {{ item.stock <= 0 ? '暂时缺货' : `库存 ${item.stock}` }}
          </span>
        </div>
        <div class="actions">
          <RouterLink
            class="details"
            :to="`/products/${item.product_id ?? item.id}`"
            :aria-label="`查看详情，${item.name}`"
          >
            查看详情 <el-icon aria-hidden="true"><ArrowRight /></el-icon>
          </RouterLink>
          <RouterLink
            v-if="authStore.isAdmin"
            class="edit"
            :to="`/products/${item.product_id ?? item.id}/edit`"
            :aria-label="`编辑，${item.name}`"
          >编辑</RouterLink>
        </div>
      </div>
    </li>
  </ul>
</template>

<script setup>
import { ArrowRight } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/useAuthStore'
import { formatPrice } from '../../utils/format'
import ProductArtwork from './ProductArtwork.vue'

defineProps({ products: { type: Array, required: true } })
const authStore = useAuthStore()
</script>

<style scoped>
.product-desc { color: var(--muted); }
.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  list-style: none;
}
.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 16px;
  transition: border-color .2s, box-shadow .2s;
}
.product-card:hover, .product-card:focus-within {
  border-color: #aca58a;
  box-shadow: 0 6px 20px #51451c14;
}
.cover { border-radius: 15px 15px 0 0; max-height: 200px; }
.product-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 16px 18px 8px;
  overflow-wrap: anywhere;
}
.product-name, .product-desc {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.product-name { font-family: var(--display); font-size: 19px; line-height: 1.5; }
.product-desc { margin: 5px 0 16px; font-size: 14px; }
.product-meta, .actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}
.product-meta { margin-top: auto; }
.price { color: var(--el-color-primary); font-size: 22px; font-weight: 700; }
.price small { font-size: 15px; margin-right: 2px; }
.stock {
  padding: 4px 9px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: 13px;
  border-radius: 8px;
}
.sold { background: var(--surface); color: var(--muted); }
.actions { margin-top: 14px; border-top: 1px solid var(--line); padding-top: 6px; }
.actions a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  min-width: 44px;
  gap: 5px;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-color-primary);
  text-decoration: none;
}
/* 将详情链接扩展到整张卡片，编辑链接独立置于上层。 */
.details::after { content: ''; position: absolute; inset: 0; border-radius: 16px; }
.actions .edit { position: relative; color: var(--muted); border-radius: 8px; }
.edit:hover { background: var(--surface); }
.details:focus-visible { outline: none; }
.details:focus-visible::after, .edit:focus-visible { outline: 3px solid var(--el-color-primary); outline-offset: 2px; }
@media (max-width: 1100px) {
  .product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 820px) {
  .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
  .product-grid { gap: 14px; grid-template-columns: minmax(0, 1fr); }
  .cover { max-height: 156px; }
  .product-body { padding: 14px 16px 6px; }
}
</style>
