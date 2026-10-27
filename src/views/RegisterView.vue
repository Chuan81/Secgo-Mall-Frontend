<template>
  <div class="auth-page">
    <div class="auth-bg"></div>
    <el-card class="auth-card" shadow="xl">
      <div class="auth-header">
        <div class="auth-logo">
          <Lightning style="font-size:32px;color:#409eff" />
        </div>
        <h2 class="auth-title">创建账号</h2>
        <p class="auth-subtitle">注册成为 Secgo-Mall 用户</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" size="large" @keyup.enter="handleRegister">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="3-20个字符" :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" :prefix-icon="Message" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="+8613800138000" :prefix-icon="Iphone" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="至少6位" :prefix-icon="Lock" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleRegister" class="auth-btn">
            {{ loading ? '注册中...' : '注 册' }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="auth-footer">
        已有账号？<router-link to="/login" class="auth-link">去登录</router-link>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { userAPI } from '../api/user'
import { ElMessage } from 'element-plus'
import { User, Lock, Message, Iphone, Lightning } from '@element-plus/icons-vue'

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
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await userAPI.register(form)
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } catch {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}
.auth-bg {
  position: absolute;
  width: 600px;
  height: 600px;
  border-radius: 50%;
  background: rgba(255,255,255,0.05);
  bottom: -200px;
  left: -200px;
}
.auth-card {
  width: 440px;
  border-radius: 16px;
  position: relative;
  z-index: 1;
}
.auth-header {
  text-align: center;
  margin-bottom: 28px;
}
.auth-logo { margin-bottom: 12px; }
.auth-title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}
.auth-subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}
.auth-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  letter-spacing: 4px;
  border-radius: 8px;
}
.auth-footer {
  text-align: center;
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}
.auth-link { color: #409eff; text-decoration: none; font-weight: 500; }
.auth-link:hover { text-decoration: underline; }
</style>
