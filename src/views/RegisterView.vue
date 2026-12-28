<template>
  <AuthLayout title="创建账号" subtitle="注册 Secgo-Mall，参与限时秒杀">
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top" size="large" novalidate @submit.prevent="handleRegister">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" autocomplete="username" placeholder="3-20个字符" :prefix-icon="User" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" type="email" autocomplete="email" placeholder="请输入邮箱" :prefix-icon="Message" />
      </el-form-item>
      <el-form-item label="手机号" prop="phone">
        <el-input v-model="form.phone" type="tel" autocomplete="tel" placeholder="+8613800138000" :prefix-icon="Iphone" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="form.password" autocomplete="new-password" type="password" show-password placeholder="至少8位" :prefix-icon="Lock" />
      </el-form-item>
      <el-button type="primary" native-type="submit" :loading="loading" class="auth-btn">
        {{ loading ? '注册中…' : '注册' }}
        <el-icon v-if="!loading" class="el-icon--right"><Right /></el-icon>
      </el-button>
    </el-form>
    <template #footer>
      已有账号？<router-link to="/login">去登录</router-link>
    </template>
  </AuthLayout>
</template>

<script setup>
import AuthLayout from '../layout/AuthLayout.vue'
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { userAPI } from '../api/user'
import { ElMessage } from 'element-plus'
import { User, Lock, Message, Iphone, Right } from '@element-plus/icons-vue'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)
const form = reactive({ username: '', email: '', phone: '', password: '' })
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, message: '密码至少8位', trigger: 'blur' },
  ],
}

async function handleRegister() {
  if (loading.value) return
  loading.value = true
  try {
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return
    await userAPI.register(form)
    ElMessage.success('注册成功，请登录')
    await router.replace('/login')
  } catch {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}
</script>
