# OPC 一站式合规管家

国内首款专为**一人有限责任公司**打造的全生命周期合规管理 SaaS 平台。3 分钟搞定合规，终身隔离无限连带责任。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router + Turbopack) |
| 语言 | TypeScript 5 |
| 数据库 | PostgreSQL + Prisma 7 (Adapter-PG) |
| 认证 | NextAuth.js v5 (JWT + 手机验证码) |
| 样式 | Tailwind CSS 4 |
| 文件存储 | AWS S3 / MinIO (预签名 URL) |
| PDF | jsPDF (客户端生成) |

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 填入数据库连接等信息

# 3. 同步数据库
npx prisma db push

# 4. 启动开发服务器
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## Docker 部署

```bash
docker build -t opc-compliance-manager .
docker run -p 3000:3000 --env-file .env opc-compliance-manager
```

## 功能概览

### 用户系统 — 手机号验证码登录/注册

短信验证码注册，自动创建账号并登录。引导流程包含公司信息录入和首次风险体检。

| 登录 | 注册 |
|------|------|
| ![登录](images/01-login.png) | ![注册](images/02-register.png) |

| 公司信息录入 | 风险体检引导 |
|--------------|--------------|
| ![公司信息](images/15-onboarding-company.png) | ![风险体检](images/16-onboarding-risk-check.png) |

---

### 首页仪表盘 — 风险总览 + 实时预警

综合风险评分、实时预警列表（高风险事项、年报截止日、待签署文书、合规日历）、快捷功能入口。

![仪表盘](images/03-dashboard.png)

---

### 公司治理 — 法律文书全生命周期

涵盖 **8 类法律文书**模板：股东决定、借款协议、分红决议、执行董事决定、监事决定、劳动合同、服务合同、保密协议。

- **生成**：选择文书类型 → 填写关键字段 → 一键生成 HTML 文书
- **预览/编辑**：文书详情页支持 HTML 预览和在线编辑保存
- **签署**：模拟法大大电子签名 API，状态流转 unsigned → pending → signed

| 文书列表 | 文书生成 |
|----------|----------|
| ![文书列表](images/04-documents-list.png) | ![文书生成](images/05-documents-generate.png) |

| 文书预览 | 在线编辑 |
|----------|----------|
| ![文书预览](images/13-document-detail.png) | ![在线编辑](images/14-document-edit.png) |

---

### 公司治理日历

月视图日历展示当月合规事件（工商年报截止、税务申报截止等）。

![公司治理日历](images/06-calendar.png)

---

### 法律风险体检

10 题问卷覆盖 **6 大维度**：公司治理、财产混同、合同风险、劳动用工、知识产权、工商税务。实时评分算法生成风险等级（低/中/高），每项风险附带后果说明和整改建议。

![风险仪表盘](images/07-risk-dashboard.png)

**风险报告**支持一键下载 PDF，包含综合评分和维度评分。

![风险报告](images/08-risk-report.png)

---

### 工商税务

- **工商年报**：当前年度填报状态、截止日期提醒、历史年报记录
- **税务申报**：增值税/企业所得税/个人所得税税种切换，申报状态跟踪

| 工商年报 | 税务申报 |
|----------|----------|
| ![工商年报](images/10-annual-report.png) | ![税务申报](images/11-tax.png) |

---

### 电子档案库

分类管理公司文件（资质文件、法律文书、财务文件、工商税务等），支持搜索筛选，通过 S3 预签名 URL 上传。

![电子档案](images/09-archive.png)

---

### 个人中心

个人信息、订阅管理（免费版/升级）、账号安全（修改密码/绑定微信/注销账号）。

![个人中心](images/12-profile.png)

## 项目结构

```
src/
├── app/
│   ├── (auth)/          # 登录/注册
│   ├── (app)/           # 主应用（仪表盘、治理、风险、档案等）
│   │   ├── dashboard/
│   │   ├── governance/  # 文书 + 日历
│   │   ├── risk/        # 体检 + 仪表盘 + 报告
│   │   ├── archive/
│   │   ├── industry-commerce/
│   │   └── tax/
│   ├── (onboarding)/    # 引导流程
│   └── api/v1/          # REST API
├── lib/
│   ├── auth.ts          # NextAuth 配置
│   ├── prisma.ts        # Prisma 客户端
│   ├── s3.ts            # S3/MinIO 存储
│   ├── sign.ts          # 电子签名服务
│   ├── alerts.ts        # 风险预警引擎
│   └── validations.ts   # Zod 校验
└── generated/prisma/    # Prisma 生成代码
```

## API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth 认证 |
| `/api/v1/user/send-code` | POST | 发送短信验证码 |
| `/api/v1/user/register` | POST | 用户注册 |
| `/api/v1/company/list` | GET | 公司列表 |
| `/api/v1/company/add` | POST | 添加公司 |
| `/api/v1/company/query-by-name` | GET | 按名称查询公司 |
| `/api/v1/document/types` | GET | 文书类型列表 |
| `/api/v1/document/list` | GET | 文书列表 |
| `/api/v1/document/generate` | POST | 生成文书 |
| `/api/v1/document/[id]` | GET/PUT | 文书详情/更新 |
| `/api/v1/sign/request` | POST | 发起签署 |
| `/api/v1/sign/status` | GET | 查询签署状态 |
| `/api/v1/sign/callback` | POST | 签署回调 Webhook |
| `/api/v1/risk/dashboard` | GET | 风险仪表盘数据 |
| `/api/v1/risk/first-check` | POST | 提交风险体检 |
| `/api/v1/risk/alerts` | GET | 实时预警列表 |
| `/api/v1/archive/list` | GET | 档案文件列表 |
| `/api/v1/archive/upload` | POST | 获取上传预签名 URL |
| `/api/v1/industry-commerce/annual-report/generate` | POST | 生成工商年报 |
| `/api/v1/industry-commerce/annual-report/submit` | POST | 提交工商年报 |

## License

MIT
