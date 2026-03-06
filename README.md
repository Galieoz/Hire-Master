# Hire Master - 求职管理系统

一个现代化的个人全生命周期求职管理平台。

## 功能特性

- **投递管理**: 跟踪所有投递记录、状态流转、优先级设置
- **时间线**: 可追溯的面试过程记录（状态变更、面试安排、复盘笔记）
- **文件管理**: 简历、Offer 函等附件管理（支持本地 / 腾讯云 COS）
- **Offer 对比**: 结构化录入薪资包，自动计算年度总包
- **仪表盘**: 转化漏斗、待办提醒、最近活动一览
- **数据分析**: 城市 / 渠道分布、月度趋势、通过率统计
- **数据导入导出**: JSON / CSV 格式备份与迁移

## 技术栈

| 层次 | 技术 |
|------|------|
| 框架 | Next.js 14 (App Router) + TypeScript |
| 数据库 | PostgreSQL + Prisma ORM |
| UI | TailwindCSS + shadcn/ui + Radix UI |
| 认证 | bcryptjs + iron-session (Cookie) |
| 文件存储 | 本地文件系统（开发）/ 腾讯云 COS（生产）|
| 图表 | Recharts |
| 部署 | Docker + docker-compose + Nginx |

## 快速开始

### 前提条件

- Node.js >= 18
- PostgreSQL 14+

### 本地开发

```bash
# 1. 克隆项目
git clone <repo-url>
cd hire-master

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env，填入数据库连接信息和 SESSION_SECRET

# 4. 初始化数据库
npx prisma db push

# 5. 启动开发服务器
npm run dev
```

访问 http://localhost:3000，注册账号并开始使用。

### 数据库命令

```bash
# 推送 schema 到数据库（开发用）
npm run db:push

# 生成 Prisma Client
npm run db:generate

# 执行数据库迁移（生产用）
npm run db:migrate

# 打开 Prisma Studio
npm run db:studio
```

## Docker 部署

### 配置生产环境变量

```bash
cp .env.production.example .env.production
# 编辑 .env.production，填写所有必要配置
```

### 构建并启动

```bash
# 构建镜像并启动所有服务
docker-compose up -d

# 初始化数据库
docker-compose exec app npx prisma db push

# 查看日志
docker-compose logs -f app
```

### 备份数据库

```bash
chmod +x scripts/backup.sh
./scripts/backup.sh
```

## 项目结构

```
src/
├── app/
│   ├── (auth)/           # 认证页面（登录/注册）
│   ├── (main)/           # 主应用页面
│   │   ├── dashboard/    # 仪表盘
│   │   ├── applications/ # 投递管理
│   │   ├── analytics/    # 数据分析
│   │   └── settings/     # 设置
│   └── api/              # API 路由
├── components/
│   ├── ui/               # shadcn/ui 基础组件
│   ├── layout/           # 布局组件（侧边栏等）
│   ├── applications/     # 投递相关组件
│   ├── timeline/         # 时间线组件
│   ├── files/            # 文件上传组件
│   └── analytics/        # 图表组件
├── lib/
│   ├── prisma.ts         # Prisma 客户端
│   ├── auth.ts           # 认证工具
│   ├── storage.ts        # 文件存储抽象
│   ├── validators.ts     # Zod 验证 schema
│   └── utils.ts          # 工具函数
└── types/
    └── index.ts          # 类型定义与常量
```

## 投递状态流转

```
DRAFT → APPLIED → OA → HR → TECH → ONSITE → OFFER
                                            ↓
                              REJECTED / WITHDRAWN / ARCHIVED
```

## API 接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/auth/register` | POST | 注册 |
| `/api/auth/login` | POST | 登录 |
| `/api/auth/logout` | POST | 登出 |
| `/api/auth/me` | GET | 当前用户 |
| `/api/applications` | GET, POST | 投递列表/创建 |
| `/api/applications/[id]` | GET, PATCH, DELETE | 投递详情 |
| `/api/applications/[id]/logs` | GET, POST | 时间线 |
| `/api/applications/[id]/offer` | GET, POST | Offer |
| `/api/files/upload` | POST | 上传文件 |
| `/api/files/[id]` | GET, DELETE | 文件操作 |
| `/api/dashboard/stats` | GET | 统计数据 |
| `/api/dashboard/reminders` | GET | 提醒 |
| `/api/analytics/*` | GET | 分析数据 |
| `/api/export` | GET | 数据导出 |
| `/api/import` | POST | 数据导入 |
| `/api/health` | GET | 健康检查 |

## 安全特性

- bcrypt 密码哈希（12 rounds）
- iron-session Cookie 加密会话
- 登录接口请求频率限制（5次/分钟）
- 软删除（数据不直接丢失）
- 文件类型白名单验证
- 路径穿越防护
- 安全响应头（X-Frame-Options, X-Content-Type-Options 等）
- Nginx 层 rate limiting

## 许可证

MIT
