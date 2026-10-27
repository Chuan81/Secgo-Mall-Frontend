<template>
  <el-empty :description="message">
    <el-button v-if="showRetry" type="primary" @click="$emit('retry')">重试</el-button>
  </el-empty>
</template>

<script setup>
defineProps({
  message: { type: String, default: '加载失败' },
  showRetry: { type: Boolean, default: true },
})
defineEmits(['retry'])
</script>
