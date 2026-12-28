<template>
  <AuthLayout title="欢迎回来" subtitle="登录你的 Secgo-Mall 账号">
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top" size="large" novalidate @submit.prevent="handleLogin">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" autocomplete="username" placeholder="请输入用户名" :prefix-icon="User" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="form.password" autocomplete="current-password" type="password" show-password placeholder="请输入密码" :prefix-icon="Lock" />
      </el-form-item>
      <el-button type="primary" native-type="submit" :loading="loading" class="auth-btn">
        {{ loading ? '登录中…' : '登录' }}
        <el-icon v-if="!loading" class="el-icon--right"><Right /></el-icon>
      </el-button>
    </el-form>
    <template #footer>
      还没有账号？<router-link to="/register">立即注册</router-link>
    </template>
  </AuthLayout>
</template>

<script setup>
import AuthLayout from '../layout/AuthLayout.vue'
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/useAuthStore'
import { ElMessage } from 'element-plus'
import { User, Lock, Right } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref(null)
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function handleLogin() {
  if (loading.value) return
  loading.value = true
  try {
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return
    await authStore.login(form)
    ElMessage.success('登录成功')
    await router.replace('/')
  } catch {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}
</script>
