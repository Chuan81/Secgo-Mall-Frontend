<template>
  <el-empty :description="message">
    <slot />
  </el-empty>
</template>

<script setup>
defineProps({ message: { type: String, default: '暂无数据' } })
</script>
