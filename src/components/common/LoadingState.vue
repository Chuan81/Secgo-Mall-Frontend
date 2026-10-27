<template>
  <div class="loading-state">
    <el-skeleton :rows="rows" animated />
  </div>
</template>

<script setup>
defineProps({ rows: { type: Number, default: 4 } })
</script>

<style scoped>
.loading-state { padding: 40px 20px; }
</style>
