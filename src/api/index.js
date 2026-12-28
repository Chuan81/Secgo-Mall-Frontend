import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'
import { useAuthStore } from '../stores/useAuthStore'

// 创建 Axios 实例，配置基础 URL 和超时时间
const request = axios.create({
  // 后端 API 基础地址，根据实际部署情况修改
  // 开发环境通过 Vite proxy 转发，生产环境请配置 VITE_API_BASE 环境变量
  baseURL: import.meta.env.VITE_API_BASE || '',
  timeout: 15000,
})

// 请求拦截器：自动注入 JWT token
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 从后端错误体里取出可展示的文案
function backendMessage(response) {
  return response?.data?.message
}

// 响应拦截器：统一解包和处理错误
request.interceptors.response.use(
  (response) => {
    // 后端统一响应格式: { code, message, data }
    return response.data?.data
  },
  (error) => {
    if (error.response) {
      const { status } = error.response
      const message = backendMessage(error.response)
      switch (status) {
        case 401: {
          const auth = useAuthStore()
          if (error.config?.url === '/api/user/login') {
            ElMessage.error(message || '用户名或密码错误')
            break
          }
          // 旧请求迟到的 401 不应清除刚登录的新会话。
          const token = localStorage.getItem('token')
          if (token && error.config?.headers?.Authorization !== `Bearer ${token}`) break
          if (!auth.isLoggedIn) break
          auth.logout()
          ElMessage.error(message || '登录已过期，请重新登录')
          if (router.currentRoute.value.meta.requiresAuth) router.replace('/login')
          break
        }
        case 403:
          ElMessage.error(message || '权限不足')
          break
        case 429:
          ElMessage.warning(message || '请求太频繁，请稍后再试')
          break
        case 400:
        case 404:
        case 409:
        case 503:
          // 参数错误 / 不存在 / 状态冲突 / 依赖不可用：展示后端文案
          ElMessage.error(message || `请求失败 (${status})`)
          break
        default:
          ElMessage.error(message || `服务器错误 (${status})`)
      }
    } else if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请检查网络')
    } else {
      ElMessage.error('网络异常，无法连接到服务器')
    }
    return Promise.reject(error)
  }
)

export default request
