<template>
  <div class="page-container">
    <header class="page-header">
      <div class="page-header-content">
        <h1 class="page-title">限时秒杀</h1>
        <p class="page-desc">查看活动结束时间和剩余库存</p>
      </div>
    </header>
    <ActiveDeals />
  </div>
</template>

<script setup>
import ActiveDeals from '../components/seckill/ActiveDeals.vue'
</script>
