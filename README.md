<img src="public/favicon.svg" width="52" height="52" alt="Secgo-Mall">

# Secgo-Mall Frontend

[Secgo-Mall](https://github.com/Chuan81/Secgo-Mall) 的中文秒杀商城前端。用户可以从首页进入限时活动，提交抢购后跟踪异步建单结果，再完成模拟支付或取消订单。管理员可以维护商品、创建活动、按用户查询订单和退款。

使用 Vue 3、Vite 8、Element Plus、Pinia、Vue Router 和 Axios。桌面端提供顶部导航和订单表格，手机端提供底部导航和订单卡片。

[后端仓库](https://github.com/Chuan81/Secgo-Mall) · [接口与联调](docs/integration.md) · [部署指南](docs/deployment.md) · [版本管理](docs/releasing.md) · [更新记录](CHANGELOG.md)

## 快速开始

在包含 `package.json` 的目录执行命令。独立仓库直接使用根目录，完整项目先进入 `frontend/`。建议使用 Node.js 22.12 以上的 22.x 或 Node.js 24，配合 npm 和已提交的锁文件。

```sh
npm ci
npm run dev
```

打开 [登录页](http://localhost:5173/login)。如果端口被占用，以 Vite 输出为准。默认配置无需创建环境文件。

- **只验证前端**时运行 `npm run check`。回归测试模拟 HTTP 响应，构建产物位于 `dist/`。
- **体验完整流程**时按[后端启动说明](https://github.com/Chuan81/Secgo-Mall#本地运行)启动服务，确认 [就绪检查](http://localhost:8080/readyz) 返回 HTTP 200。Vite 默认将 `/api` 代理至 `http://localhost:8080`。
- **连接其他环境**时参考[配置说明](docs/deployment.md)。接口路径已带 `/api`，不要在 `VITE_API_BASE` 末尾再次添加它。

## 页面与权限

| 入口 | 页面路径 | 访问条件 |
| --- | --- | --- |
| 登录、注册 | `/login`、`/register` | 访客 |
| 首页、商品列表、详情 | `/`、`/products`、`/products/:id` | 已登录 |
| 限时秒杀、活动详情 | `/seckill/active`、`/seckill/:id` | 已登录 |
| 我的订单、订单详情 | `/orders`、`/orders/:id` | 已登录 |
| 个人资料、修改密码 | `/profile`、`/profile/password` | 已登录 |
| 创建与编辑商品 | `/products/create`、`/products/:id/edit` | 管理员 |
| 全部活动、创建活动 | `/seckill/all`、`/seckill/create` | 管理员 |
| 订单管理 | `/orders/manage` | 管理员 |

抢购返回 HTTP 202 后，订单详情会自动查询建单结果。只有待支付订单的所有者可以模拟支付或取消。支付调用演示回调，不涉及真实资金。商品接口当前没有图片字段，列表和详情使用本地 SVG 包裹插画。

## 开发与验证

| 命令 | 用途 |
| --- | --- |
| `npm ci` | 按锁文件安装依赖 |
| `npm run dev` | 启动开发服务器，支持热更新 |
| `npm test` | 运行 Node 测试，覆盖登录、权限、翻页、抢购和订单状态 |
| `npm run build` | 生成生产静态资源 |
| `npm run check` | 依次运行测试和生产构建 |
| `npm run preview` | 本地预览已构建的应用 |

```text
src/
├── api/          Axios 实例、响应解包与各业务接口
├── components/   通用状态组件、商品、活动和订单组件
├── layout/       登录注册布局与商城导航
├── router/       懒加载路由和访问控制
├── stores/       用户、商品、秒杀和订单状态
├── utils/        时间窗、格式化、分页与常量
└── views/        页面视图
tests/            模拟 HTTP 响应的回归测试
public/           站点图标与山景照片
```

新增 Element Plus 组件时，在使用它的视图中导入组件，并检查 [main.js](src/main.js) 是否已引入对应样式。完整的路由定义见 [router/index.js](src/router/index.js)。

## 视觉素材

登录、注册和首页共用的 [山景照片](public/hills.jpg) 来自 [Unsplash](https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=2000&q=85)，随站点本地加载。商品使用按 ID 区分配色的 SVG 插画。

## 发布

独立仓库的 [GitHub Actions](.github/workflows/ci.yml) 会检查版本、安装依赖、运行回归测试、构建前端与 Docker 镜像。发布标签采用 `v主版本.次版本.修订号`，与 [package.json](package.json) 保持一致。首次推送和后续同步见[发布步骤](docs/releasing.md)。
