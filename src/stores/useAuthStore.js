import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { userAPI } from '../api/user'
import { ROLE } from '../utils/constants'

/**
 * 认证状态管理
 * - login() 后自动调 fetchUserInfo() 获取 role
 * - initializeAuth() 在 App 启动时执行，有 token 则恢复登录态
 */
export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(null) // { uid, username, role }

  const isLoggedIn = computed(() => !!token.value)
  const role = computed(() => userInfo.value?.role || '')
  const isAdmin = computed(() => role.value === ROLE.ADMIN)
  const username = computed(() => userInfo.value?.username || '')
  const uid = computed(() => userInfo.value?.uid || 0)

  /** 登录：保存 token 并获取用户信息 */
  async function login(loginData) {
    const data = await userAPI.login(loginData)
    token.value = data.token
    localStorage.setItem('token', data.token)
    // 登录接口不返回 role，需立即调 /api/user/info
    await fetchUserInfo()
    return data
  }

  /** 获取当前用户信息（含 role） */
  async function fetchUserInfo() {
    const info = await userAPI.getInfo()
    userInfo.value = info
    localStorage.setItem('role', info.role || '')
    return info
  }

  /** 初始化：如果本地有 token 则恢复登录态 */
  async function initializeAuth() {
    if (!token.value) return
    try {
      await fetchUserInfo()
    } catch {
      // token 无效，清除登录态
      logout()
    }
  }

  /** 退出登录 */
  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('role')
  }

  return {
    token, userInfo, isLoggedIn, role, isAdmin, username, uid,
    login, fetchUserInfo, initializeAuth, logout,
  }
})
