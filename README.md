# Secgo-Mall 前端

高并发秒杀商城系统的 Vue 3 前端，覆盖用户、商品、秒杀、订单四大模块，支持普通用户和管理员双角色。

## 技术栈

| 类别 | 技术 | 说明 |
|------|------|------|
| 框架 | Vue 3 (Composition API) | `<script setup>` 语法 |
| 构建 | Vite 8 | 快速热更新 |
| UI | Element Plus | 全量引入，免配置 |
| 路由 | Vue Router 4 | 懒加载 + 全局守卫 |
| 状态 | Pinia | 4 个 Store（auth / product / seckill / order） |
| HTTP | Axios | 拦截器自动注入 JWT + 统一错误处理 |

## 目录结构

```
frontend/
├── index.html                     # HTML 入口
├── vite.config.js                 # Vite 配置 + API 代理
├── package.json
└── src/
    ├── main.js                    # 应用入口（注册 Element Plus / Pinia / Router）
    ├── App.vue                    # 根组件（启动认证 + Loading 画面）
    ├── api/                       # Axios 实例 + 各模块 API
    │   ├── index.js               #   Axios 拦截器（JWT 注入 + 错误处理）
    │   ├── user.js                #   用户 API（注册/登录/信息/改密）
    │   ├── product.js             #   商品 API（CRUD + 分页）
    │   ├── seckill.js             #   秒杀 API（列表/创建/抢购）
    │   └── order.js               #   订单 API（列表/详情/支付/取消/退款）
    ├── stores/                    # Pinia 状态管理
    │   ├── useAuthStore.js        #   认证（token 管理 + 用户信息 + 路由恢复）
    │   ├── useProductStore.js     #   商品状态
    │   ├── useSeckillStore.js     #   秒杀状态
    │   └── useOrderStore.js       #   订单状态
    ├── router/
    │   └── index.js               # 17 条路由 + 全局守卫（auth / admin / guest）
    ├── layout/
    │   └── AppLayout.vue          # 主布局（深色侧边栏 + 顶栏 + 面包屑）
    ├── views/                     # 16 个页面视图
    │   ├── LoginView.vue          #   登录（渐变背景 + 圆角卡片）
    │   ├── RegisterView.vue       #   注册
    │   ├── HomeView.vue           #   首页（欢迎横幅 + 统计卡片 + 快捷入口）
    │   ├── ProductListView.vue    #   商品列表（卡片网格）
    │   ├── ProductDetailView.vue  #   商品详情
    │   ├── ProductCreateView.vue  #   创建商品 (admin)
    │   ├── ProductEditView.vue    #   编辑商品 (admin)
    │   ├── SeckillActiveView.vue  #   秒杀活动（红色抢购卡片）
    │   ├── SeckillDetailView.vue  #   秒杀详情 + 抢购
    │   ├── SeckillAllView.vue     #   全部秒杀 (admin)
    │   ├── SeckillCreateView.vue  #   创建秒杀 (admin)
    │   ├── OrderListView.vue      #   我的订单
    │   ├── OrderDetailView.vue    #   订单详情
    │   ├── OrderManageView.vue    #   订单管理 (admin)
    │   ├── UserProfileView.vue    #   个人信息
    │   ├── ChangePasswordView.vue #   修改密码
    │   └── NotFoundView.vue       #   404
    ├── components/
    │   ├── common/                # LoadingState / ErrorState / EmptyState
    │   ├── product/               # ProductForm（创建/编辑复用）
    │   ├── seckill/               # SeckillForm + PurchaseButton（含 6 种状态）
    │   └── order/                 # OrderTable（订单表格复用）
    └── utils/
        ├── constants.js           # 订单/秒杀状态枚举
        └── format.js              # 日期/价格格式化
```

## 路由表

| 路径 | 页面 | 认证 | Admin |
|------|------|------|-------|
| `/login` | 登录 | 否 | - |
| `/register` | 注册 | 否 | - |
| `/` | 首页 | 是 | - |
| `/products` | 商品列表 | 是 | - |
| `/products/create` | 创建商品 | 是 | 是 |
| `/products/:id` | 商品详情 | 是 | - |
| `/products/:id/edit` | 编辑商品 | 是 | 是 |
| `/seckill/active` | 秒杀活动 | 是 | - |
| `/seckill/all` | 全部秒杀 | 是 | 是 |
| `/seckill/create` | 创建秒杀 | 是 | 是 |
| `/seckill/:id` | 秒杀详情 | 是 | - |
| `/orders` | 我的订单 | 是 | - |
| `/orders/:id` | 订单详情 | 是 | - |
| `/orders/manage` | 订单管理 | 是 | 是 |
| `/profile` | 个人信息 | 是 | - |
| `/profile/password` | 修改密码 | 是 | - |
| `/*` | 404 | - | - |

路由守卫逻辑：
- `meta.requiresAuth` 且无 token → 重定向 `/login`
- `meta.admin` 且 role ≠ admin → 重定向 `/` + 提示
- `meta.guest` 且有 token → 重定向 `/`

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 8

### 安装和启动

```bash
# 安装依赖
npm install

# 开发环境启动（默认代理后端 localhost:8080）
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

### 后端 API 配置

开发环境默认通过 Vite proxy 将 `/api` 请求转发到 `http://localhost:8080`（配置在 `vite.config.js`）。

生产环境通过环境变量配置后端地址：

```bash
# Windows PowerShell
$env:VITE_API_BASE="http://your-api-server:8080"
npm run build

# 或使用 .env 文件
# 创建 .env.production 文件，写入：
VITE_API_BASE=http://your-api-server:8080
```

## 功能模块

### 用户模块
- **注册**：用户名、邮箱、手机号、密码
- **登录**：JWT 认证，登录后自动拉取用户角色
- **修改密码**：需旧密码验证
- **页面刷新恢复登录态**：自动从 localStorage 恢复 token 并拉取用户信息

### 商品模块
- **浏览**：卡片网格展示，支持分页
- **详情**：商品信息 + 描述
- **管理（admin）**：创建/编辑/删除商品

### 秒杀模块
- **实时抢购**：Redis Lua 脚本原子扣减库存
- **实时库存**：秒杀列表展示 Redis 实时库存
- **抢购按钮**：6 种状态（未开始 / 进行中 / 已抢光 / 抢购中 / 成功 / 限流冷却）
- **管理（admin）**：创建秒杀活动、查看全部

### 订单模块
- **我的订单**：分页列表，支持支付/取消
- **订单详情**：完整信息展示 + 操作
- **模拟支付**：本地支付回调测试
- **管理（admin）**：按用户 ID 查询、退款操作

## 数据流向

```
用户操作 → API (Axios) → Vite Proxy (开发) → 后端接口
                                                 ↓
用户界面 ← Pinia Store ← API 响应解包 ← 响应拦截器
```

## 如何为商品添加图片

当前商品模型只包含文本字段（名称、描述、价格、库存），没有图片字段。以下是从前端到后端的完整实现方案。

### 方案一：图片 URL（快速入门）

适合商品图片已托管在 CDN 或外部图床的场景。

**后端改动**（`Secgo-Mall/internal/model/product.go`）：
```go
type Product struct {
    // ... 原有字段
    ImageURL string `gorm:"column:image_url;type:varchar(500)" json:"image_url"` // 新增
}
```
运行后 GORM 会自动新增 `image_url` 列。然后分别在 `dto/product.go` 的 `CreateProductRequest` 和 `UpdateProductRequest` 中加上 `ImageURL string \`json:"image_url"\``。

**前端改动**：

`api/product.js` — 无需改动（已透传所有字段）。

`components/product/ProductForm.vue` — 表单中增加图片 URL 输入：
```vue
<el-form-item label="商品图片" prop="image_url">
  <el-input v-model="form.image_url" placeholder="https://example.com/image.jpg" />
  <div v-if="form.image_url" class="preview">
    <img :src="form.image_url" style="max-width:200px;margin-top:8px;border-radius:8px" />
  </div>
</el-form-item>
```

`views/ProductListView.vue` — 商品卡片中用图片替换图标占位：
```vue
<div class="product-image">
  <img v-if="item.image_url" :src="item.image_url" style="width:100%;height:100%;object-fit:cover" />
  <el-icon v-else :size="48" color="#c0c4cc"><Goods /></el-icon>
</div>
```

`views/ProductDetailView.vue` — 详情页同样替换图片占位。

### 方案二：文件上传（完整功能）

适合管理员本地上传图片，后端存储并提供访问。

**后端**：
1. 新增文件上传接口：`POST /api/upload`，接收 `multipart/form-data`，保存文件到服务器目录（如 `uploads/`），返回可访问的 URL
2. 商品创建/编辑时 `image_url` 字段填入上传返回的 URL

**前端**：

`api/product.js` — 新增上传 API：
```js
/** 上传图片 */
upload(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
```

`components/product/ProductForm.vue` — 改用 Element Plus Upload 组件：
```vue
<el-form-item label="商品图片" prop="image_url">
  <el-upload
    :action="uploadUrl"
    :headers="{ Authorization: `Bearer ${token}` }"
    :on-success="handleUploadSuccess"
    :before-upload="beforeUpload"
    list-type="picture-card"
    :limit="1"
  >
    <el-icon><Plus /></el-icon>
  </el-upload>
</el-form-item>
```

其中 `uploadUrl` 为后端上传接口地址，上传成功后把返回的 URL 写入表单的 `image_url` 字段。

### 前端图片展示（两种方案通用）

更新 `ProductListView.vue` 的卡片图片区：
```vue
<div class="product-image">
  <el-image
    v-if="item.image_url"
    :src="item.image_url"
    fit="cover"
    style="width:100%;height:100%"
  >
    <template #error>
      <el-icon :size="48" color="#c0c4cc"><PictureFilled /></el-icon>
    </template>
  </el-image>
  <el-icon v-else :size="48" color="#c0c4cc"><Goods /></el-icon>
</div>
```

同时从 `element-plus/icons-vue` 导入 `PictureFilled` 替换 `Goods`。

## 设计要点

1. **认证恢复**：`App.vue` 的 `onMounted` 调用 `initializeAuth()`，有 token 则拉取用户信息，失败则清除
2. **路由守卫**：`beforeEach` 中判断 `isLoggedIn`、`isAdmin`、`guest` 三种守卫
3. **状态覆盖**：每个列表页面都处理了 loading → error → empty → 正常渲染 四种状态
4. **抢购按钮**：根据秒杀时间自动切换状态（未开始/进行中/已结束），支持 429 限流冷却
5. **订单号精度**：后端雪花算法订单号以 JSON 字符串传输，避免 JavaScript 精度丢失
6. **菜单权限**：侧边栏 `v-if="authStore.isAdmin"` 动态显示管理菜单
