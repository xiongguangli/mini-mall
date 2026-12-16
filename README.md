# Mini Mall

一个微型电商演示项目：Next.js 16 (App Router) + TypeScript + Prisma 5 + SQLite + TailwindCSS 4。

## 功能

- **商品浏览**：首页商品列表、关键词搜索、分类筛选、商品详情
- **用户认证**：注册 / 登录 / 退出（自研 JWT + httpOnly Cookie，`jose` + `bcryptjs`）
- **购物车**：加购（累加并校验库存）、改数量、删除、金额汇总
- **下单与订单**：事务创建订单（校验并扣减库存）、模拟支付、取消订单（回补库存）、我的订单
- **后台管理** `/admin`：数据概览、商品 CRUD、分类 CRUD、订单列表与状态流转（待支付 → 已支付 → 已发货 → 已完成 / 已取消）

## 快速开始

```bash
npm install          # 会自动执行 prisma generate
npx prisma migrate dev   # 创建数据库 prisma/dev.db
npm run db:seed      # 写入演示分类、商品与账号
npm run dev          # http://localhost:3000
```

可选：设置环境变量 `AUTH_SECRET`（任意足够随机的字符串）用于签发登录 JWT；未设置时使用开发用默认值。可写入 `.env.local`：

```
AUTH_SECRET=<随机字符串>
```

## 演示账号

| 角色 | 邮箱 | 密码 |
| --- | --- | --- |
| 管理员 | admin@example.com | admin123 |
| 普通用户 | user@example.com | user123 |

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建 |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm run test` | Vitest 组件测试 |
| `npm run lint` | ESLint |
| `npm run db:migrate` | 执行 Prisma 迁移 |
| `npm run db:seed` | 写入种子数据 |
| `npm run db:studio` | 打开 Prisma Studio |

## 目录结构

```
prisma/
  schema.prisma        # 数据模型（User / Category / Product / CartItem / Order / OrderItem）
  seed.ts              # 种子数据
src/
  app/
    page.tsx           # 首页：列表 + 搜索 + 分类筛选
    products/[slug]/   # 商品详情
    login|register/    # 登录 / 注册
    cart/ checkout/ orders/  # 购物车、结算、订单
    admin/             # 后台（layout 内校验 ADMIN 角色）
  actions/             # Server Actions：auth / cart / orders / admin
  lib/                 # prisma 单例、auth(JWT)、cart、constants、format
  components/          # 组件（每个组件一个文件夹：index.tsx / types.ts / *.test.tsx）
```

## 说明

- 价格以整数「分」存储和计算，展示时由 `formatPrice` 格式化
- SQLite 不支持 Prisma `enum`，角色与订单状态用字符串常量表示，集中定义在 `src/lib/constants.ts`
- 所有支付均为模拟，点击「模拟支付」即把订单标记为已支付
- 权限校验在 `admin/layout.tsx` 与每个后台 Server Action 内各做一次，不依赖中间件
