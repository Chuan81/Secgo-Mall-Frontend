# 接口与联调

[返回首页](../README.md) · [后端接口定义](https://github.com/Chuan81/Secgo-Mall/blob/master/docs/swagger/swagger.yaml) · [本地 Swagger UI](http://localhost:8080/swagger/index.html)

## 首次联调

1. 按[后端说明](https://github.com/Chuan81/Secgo-Mall/blob/master/README.md)启动服务及依赖。需要演示数据时，在隔离的开发环境运行后端提供的 seed 命令。演示账号见[后端接口测试指南](https://github.com/Chuan81/Secgo-Mall/blob/master/docs/api-test.md)。
2. 在前端执行 `npm ci` 和 `npm run dev`。浏览器访问 `/register`，填写用户名、邮箱、带国家区号的国际格式手机号和至少 8 位密码，或直接登录演示账号。
3. 如首页没有活动，用管理员账号创建商品，再用商品 ID 创建覆盖当前时间的活动。普通账号仅能浏览和参与活动。
4. 进入活动详情，点击“立即抢购”。收到订单号后检查详情是否从处理中转为待支付，再选择模拟支付或取消。用管理员账号查询该用户的订单，检查已支付订单的退款入口。

## 请求约定

[Axios 实例](../src/api/index.js) 为含登录凭据的请求添加 `Authorization: Bearer <token>`，超时为 15 秒。成功响应读取 `data`，错误优先展示后端的 `message`。列表响应采用 `{ list, total, page, size }`，也兼容直接返回数组的旧接口。

| 模块 | 主要请求 | 前端处理 |
| --- | --- | --- |
| [用户](../src/api/user.js) | `POST /api/user/login`、`GET /api/user/info` | 登录读取用户资料和角色。刷新后先恢复资料，再判断路由权限 |
| [商品](../src/api/product.js) | `GET /api/product/list`、`PUT /api/product/update` | 列表页码保存在 URL。编辑只提交变更字段，避免覆盖并发扣减后的库存 |
| [活动](../src/api/seckill.js) | `GET /api/seckill/list/active`、`POST /api/seckill/purchase` | 创建活动时提交 Unix 秒。展示时按浏览器本地时间解析服务端时间 |
| [订单](../src/api/order.js) | `GET /api/order/info/:id`、`POST /api/order/cancel`、`POST /api/pay/callback` | 订单号全程使用字符串，避免长整数精度丢失 |
| 管理 | `GET /api/order/list/:user_id`、`POST /api/order/refund` | 按用户分页查询，已支付订单可退款 |

用户登录状态由 [useAuthStore](../src/stores/useAuthStore.js) 管理，浏览器在 localStorage 保存 token 和角色。菜单根据用户资料显示，接口权限由后端校验。修改密码后需要重新登录。

## 抢购和订单状态

`POST /api/seckill/purchase` 返回 HTTP 202 表明请求已受理。前端使用响应中的 `order_id` 打开订单详情，最终状态以订单接口为准。

| 状态码 | 页面显示 | 可执行操作 |
| --- | --- | --- |
| `-1` | 处理中 | 首次查询后每隔约 1 秒再查一次，最多自动重查 10 次。仍在处理中时稍后刷新详情 |
| `0` | 待支付 | 订单所有者可模拟支付或取消 |
| `1` | 已支付 | 管理员可在订单管理页退款 |
| `2`、`3` | 已取消、已退款 | 查看详情 |
| `4` | 建单失败 | 核对活动时间和库存后可重新尝试 |

收到 HTTP 429 后，抢购按钮冷却 3 秒。遇到请求超时，先查“我的订单”确认结果。活动卡片反映最近一次查询时的库存，页面不会持续轮询库存。

## 商品图片扩展

如果后续支持商品图片，可以让后端的商品模型、创建与更新 DTO、列表和详情响应统一提供 `image_url`。图片可直接使用已托管的 URL，也可由新增的上传接口返回。当前版本没有上传接口。

在 [ProductForm](../src/components/product/ProductForm.vue) 中同时更新表单初值、编辑回填和创建请求体。编辑时保留字段差异比较。在 [ProductGrid](../src/components/product/ProductGrid.vue) 和 [商品详情](../src/views/ProductDetailView.vue) 中展示图片，地址缺失或加载失败时回退至 [ProductArtwork](../src/components/product/ProductArtwork.vue)。
