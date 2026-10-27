<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-header-content">
        <el-button class="back-btn" text @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <h2 class="page-title">创建秒杀活动</h2>
      </div>
    </div>
    <el-row justify="center">
      <el-col :xs="24" :sm="20" :md="16" :lg="12">
        <el-card shadow="never" class="form-card">
          <SeckillForm @success="$router.push('/seckill/all')" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ArrowLeft } from '@element-plus/icons-vue'
import SeckillForm from '../components/seckill/SeckillForm.vue'
</script>

<style scoped>
.form-card { border-radius: 16px; border: none; padding: 8px; }
</style>
