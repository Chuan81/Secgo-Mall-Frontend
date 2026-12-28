# 构建与部署

[返回首页](../README.md) · [接口联调](integration.md) · [发布步骤](releasing.md)

默认从站点根路径 `/` 提供应用。以下命令在包含 `package.json` 的目录执行。

## 选择 API 地址

| 使用场景 | `VITE_API_BASE` | 请求走向 |
| --- | --- | --- |
| 本地开发 | 留空 | Vite 将 `/api` 代理到 `http://localhost:8080` |
| 同域部署 | 留空 | 网关或 Nginx 将 `/api/` 转发给后端 |
| API 使用独立域名 | 如 `https://api.example.com` | 浏览器直接请求该域名，网关需允许前端来源和 Authorization 请求头 |

本地覆盖可复制 [.env.example](../.env.example) 为 `.env.local`，修改后重启 Vite。接口模块已包含 `/api` 前缀。Vite 在构建时把 `VITE_*` 值写入浏览器资源，只能填写公开配置。切换 API 地址要重新构建。默认服务端口可在 [vite.config.js](../vite.config.js) 查看。

## 静态文件部署

```sh
npm ci
npm run check
npm run preview
```

将 `dist/` 内的文件部署到站点根目录。生产网关需要单独配置 API 转发，Vite 开发代理不会打包进静态文件。使用 Vue Router 的 History 模式时，让页面路径回退到 `/index.html`，保留 API 路径和静态资源原本的 HTTP 状态码。可参考 [nginx.conf](../nginx.conf)。

## Docker 与 Nginx

[Dockerfile](../Dockerfile) 在 Node.js 22 镜像中安装依赖、构建静态文件，运行阶段使用非特权 Nginx，监听容器端口 8080。

```sh
docker build -t secgo-mall-frontend:0.1.0 .
```

**后端在宿主机运行**时，确保后端监听容器可访问的地址及 8080 端口，并将主机名 `backend` 解析到宿主机网关。

```sh
docker run --rm --name secgo-web -p 127.0.0.1:3000:8080 --add-host=backend:host-gateway secgo-mall-frontend:0.1.0
```

**后端在容器网络运行**时，将前端加入已有网络。下面假定网络名为 `secgo-net`，后端容器的服务名或网络别名为 `backend`。

```sh
docker run --rm --name secgo-web -p 127.0.0.1:3000:8080 --network secgo-net secgo-mall-frontend:0.1.0
```

访问 [商城](http://localhost:3000/login) 和 [Swagger UI](http://localhost:3000/swagger/index.html)。镜像内置配置将 `/api/`、`/swagger/` 转发至 `http://backend:8080`，启动时必须能解析 `backend`。即使通过 `docker build --build-arg VITE_API_BASE=https://api.example.com` 改了浏览器请求地址，Nginx 上游仍然需要解析。仅使用外部 API 时可选择静态文件部署，或替换镜像内的代理配置。

## 验收与排查

| 现象 | 检查方法 |
| --- | --- |
| 登录请求失败或返回 502 | 先访问后端 `/readyz`。确认 Vite 的目标地址或 Nginx 所在网络能访问后端 |
| Nginx 启动报告 `host not found in upstream` | 检查容器网络中的 `backend` 服务名或宿主机映射 |
| 接口地址出现 `/api/api` | 去掉 `VITE_API_BASE` 中重复的路径前缀，再构建 |
| 直接刷新 `/products` 返回 404 | 检查单页应用回退规则。登录后刷新详情页应仍能显示内容 |
| 资源缺失时返回 HTML | 确认静态资源路径单独处理。请求 `/assets/missing.js` 应返回 404 |
| 浏览器提示跨域错误 | 检查网关的来源、预检请求和允许的请求头，或使用同域代理 |
