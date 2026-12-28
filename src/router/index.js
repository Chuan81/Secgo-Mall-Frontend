import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/useAuthStore'
import { ElMessage } from 'element-plus'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { guest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterView.vue'),
    meta: { guest: true },
  },
  {
    path: '/',
    component: () => import('../layout/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'Home', component: () => import('../views/HomeView.vue') },
      // 商品
      { path: 'products', name: 'ProductList', component: () => import('../views/ProductListView.vue') },
      { path: 'products/create', name: 'ProductCreate', component: () => import('../views/ProductCreateView.vue'), meta: { admin: true } },
      { path: 'products/:id', name: 'ProductDetail', component: () => import('../views/ProductDetailView.vue') },
      { path: 'products/:id/edit', name: 'ProductEdit', component: () => import('../views/ProductEditView.vue'), meta: { admin: true } },
      // 秒杀
      { path: 'seckill/active', name: 'SeckillActive', component: () => import('../views/SeckillActiveView.vue') },
      { path: 'seckill/all', name: 'SeckillAll', component: () => import('../views/SeckillAllView.vue'), meta: { admin: true } },
      { path: 'seckill/create', name: 'SeckillCreate', component: () => import('../views/SeckillCreateView.vue'), meta: { admin: true } },
      { path: 'seckill/:id', name: 'SeckillDetail', component: () => import('../views/SeckillDetailView.vue') },
      // 订单
      { path: 'orders', name: 'OrderList', component: () => import('../views/OrderListView.vue') },
      { path: 'orders/manage', name: 'OrderManage', component: () => import('../views/OrderManageView.vue'), meta: { admin: true } },
      { path: 'orders/:id', name: 'OrderDetail', component: () => import('../views/OrderDetailView.vue') },
      // 用户
      { path: 'profile', name: 'UserProfile', component: () => import('../views/UserProfileView.vue') },
      { path: 'profile/password', name: 'ChangePassword', component: () => import('../views/ChangePasswordView.vue') },
    ],
  },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('../views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (to.path !== from.path) return savedPosition || { top: 0 }
  },
  routes,
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  if (authStore.isLoggedIn && !authStore.userInfo) {
    await authStore.initializeAuth()
  }

  // 需要认证但未登录 -> 跳转登录
  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return next('/login')
  }

  // 已登录访问登录/注册页 -> 跳首页
  if (to.meta.guest && authStore.isLoggedIn) {
    return next('/')
  }

  // 需要 admin 权限但不是 admin
  if (to.meta.admin && !authStore.isAdmin) {
    ElMessage.error('权限不足')
    return next('/')
  }

  next()
})

export default router
