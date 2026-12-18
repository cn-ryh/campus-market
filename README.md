# 校园好物市集

基于 Next.js、TypeScript、Tailwind CSS、Ant Design 与 Axios 的校园商品市集前端，后端对接 `../koa-ts-backend`（默认本地地址 `http://127.0.0.1:4100`）。

## 功能与角色

- **游客**：浏览商品列表、筛选搜索、查看商品详情。
- **买家**：注册/登录后可下单、查看并取消自己的订单、发起支付宝/微信模拟支付。
- **卖家**：注册/登录后可发布商品、管理自己商品的上下架，不展示发布之外的购买入口。
- 未登录访问订单页会提示先登录；卖家访问订单页会被拦截并引导返回商品市集。
- 接口金额统一为整数分，界面展示统一为 `¥xx.xx`。
- 支付创建后每秒轮询一次，最多 10 次；组件卸载时会清除定时器并中止请求。

## 技术栈

- Next.js 16（App Router）
- React 19
- TypeScript
- Tailwind CSS 4
- Ant Design 6 + `@ant-design/icons` + `@ant-design/nextjs-registry`
- Axios
- Vitest

## 本地启动

需要 Node.js 22+，当前使用 Yarn 1。

### 1. 启动后端

```bash
cd ../koa-ts-backend
cp .env.example .env
PORT=4100 pnpm dev
```

### 2. 配置前端环境变量

复制 `.env.example` 为 `.env.local`，使用 Gateway 模式：

```dotenv
NEXT_PUBLIC_API_MODE=gateway
NEXT_PUBLIC_GATEWAY_BASE_URL=http://127.0.0.1:4100
```

### 3. 启动前端

```bash
yarn install
yarn dev --port 3101
```

打开 <http://localhost:3101>。

### 4. 运行测试与检查

```bash
yarn test
yarn lint
npx tsc --noEmit
yarn build
```

## 演示账号

- 买家：`buyer / buyer123`
- 卖家：`seller / seller123`

也可在登录页切换到「注册买家」/「注册卖家」自行注册。

## 目录说明

```text
app/                 页面路由与全局布局
components/          导航、Ant Design Provider 与通用 UI 组件
features/auth/       登录/注册 API、会话与表单
features/products/   商品接口、类型、校验与组件
features/orders/     订单接口、列表、取消与支付弹窗
features/payments/   支付接口与轮询 Hook
lib/                 Axios Client、金额、认证 Token 等基础设施
tests/               Vitest 单元测试
```

所有请求通过 `lib/api-client.ts` 统一发出。Gateway 模式下，请求拦截器会自动附加 `Authorization: Bearer`；401 会清理当前标签页的登录会话。

## Mock 模式

仍可切换到原始 mock 服务：

```dotenv
NEXT_PUBLIC_API_MODE=mock
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3001
```

```bash
node ../lzu_internship_preliminary/frontend/mock/server.mjs
```

原始题目仓库中的 `frontend/mock/` 不应修改。
