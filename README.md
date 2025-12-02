# 学生体质健康评测系统

一个基于 Web 的学生体质健康评测系统，提供数据录入、统计分析、可视化展示和报告生成等功能。

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/react-18.x-blue)](https://reactjs.org/)

## 项目概述

学生体质健康评测系统旨在解决学校体质健康监测中的数据录入效率低、数据不统一、缺乏可视化分析和长期跟踪能力等问题。系统采用前后端分离架构，提供以下核心功能：

- 📊 **数据仪表盘**：整体概况统计和可视化展示
- ✍️ **数据录入**：学生信息和体测数据的快速录入，支持批量导入
- 📈 **数据分析**：多维度筛选和智能分析（含 AI 智能分析）
- 📄 **报告生成**：个人、班级、年级报告的生成和导出
- ⚙️ **系统设置**：数据管理和系统配置

## ✨ 特性

- 🚀 **高性能**：路由级代码分割、Chart.js 按需加载、数据库索引优化
- 📱 **响应式设计**：完美支持桌面、平板和移动设备
- 🎨 **现代化 UI**：基于 Tailwind CSS 的设计系统，遵循 Material Design 规范
- 🔒 **数据安全**：支持数据备份和恢复
- 📊 **丰富的图表**：柱状图、折线图、雷达图、饼图等多种可视化方式
- 🤖 **AI 分析**：集成大模型 API，提供智能数据分析和建议
- 📥 **批量导入**：支持 Excel 批量导入学生数据
- 📤 **多格式导出**：支持 PDF、Excel 格式报告导出

## 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **状态管理**: Zustand
- **路由**: React Router v6
- **样式**: Tailwind CSS 3.x
- **图表**: Chart.js 4.x
- **表单**: React Hook Form + Zod
- **Excel**: SheetJS (xlsx)
- **PDF**: jsPDF + html2canvas

### 后端
- **运行时**: Node.js 18+
- **框架**: Express.js
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **ORM**: Prisma
- **验证**: Zod

## 项目结构

```
student-fitness-assessment/
├── client/                 # 前端项目
│   ├── src/
│   │   ├── components/    # 通用组件
│   │   ├── pages/         # 页面组件
│   │   ├── services/      # API 服务
│   │   ├── stores/        # 状态管理
│   │   ├── types/         # 类型定义
│   │   └── utils/         # 工具函数
│   └── package.json
├── server/                # 后端项目
│   ├── src/
│   │   ├── routes/        # 路由定义
│   │   ├── controllers/   # 控制器
│   │   ├── services/      # 业务逻辑
│   │   └── utils/         # 工具函数
│   ├── prisma/            # 数据库模型
│   └── package.json
└── README.md
```

## 快速开始

### 环境要求

- Node.js 18+ 
- npm 或 yarn
- SQLite (开发环境) / PostgreSQL (生产环境)

### 安装步骤

1. **克隆项目**

```bash
git clone <repository-url>
cd student-fitness-assessment
```

2. **安装依赖**

```bash
# 安装前端依赖
cd client
npm install

# 安装后端依赖
cd ../server
npm install
```

3. **配置环境变量**

```bash
# 后端环境变量
cd server
cp .env.example .env
# 编辑 .env 文件，配置数据库连接和其他设置

# 前端环境变量（可选）
cd ../client
cp .env.example .env
```

4. **初始化数据库**

```bash
cd server
npx prisma migrate dev
npx prisma db seed  # 可选：导入示例数据
```

### 开发环境运行

```bash
# 启动后端服务器 (默认端口 3000)
cd server
npm run dev

# 新开一个终端，启动前端开发服务器 (默认端口 5173)
cd client
npm run dev
```

访问 http://localhost:5173 查看应用。

### 构建生产版本

```bash
# 构建前端
cd client
npm run build
# 构建产物在 client/dist 目录

# 构建后端
cd server
npm run build
# 构建产物在 server/dist 目录
```

### 生产环境部署

```bash
# 使用 PM2 部署后端
cd server
npm run build
pm2 start dist/index.js --name student-fitness-api

# 前端静态文件部署到 Nginx 或其他 Web 服务器
# 将 client/dist 目录内容复制到 Web 服务器根目录
```

## 设计参考

项目根目录下的 `design.html` 文件包含完整的 UI 设计稿，前端实现严格遵循该设计规范。设计稿也可在 `client/public/design.html` 中查看。

### 设计系统

- **主色调**：蓝色 (#1e88e5)
- **辅助色**：绿色 (#4caf50)、橙色 (#ff9800)、红色 (#f44336)
- **字体**：Inter, system-ui, sans-serif
- **布局**：侧边栏 256px，响应式断点 768px
- **图表**：Chart.js，统一高度 320px

详细设计规范请参考 `client/src/styles/designSystem.ts`。

## 开发规范

### 代码格式化

```bash
# 前端代码格式化
cd client
npm run format

# 后端代码格式化
cd server
npm run format
```

### 代码检查

```bash
# 前端 ESLint 检查
cd client
npm run lint

# 后端 ESLint 检查
cd server
npm run lint
```

## 数据模型

### 学生基本信息

学生信息包含以下字段：
- **学号**：唯一标识，必填
- **姓名**：必填
- **性别**：男/女，必填
- **出生日期**：必填
- **年级**：自由文本输入，必填（如：一年级、初一、高二等）
- **班级**：自由文本输入，必填（如：1班、A班、实验班等）

**重要说明**：
- 年级和班级字段支持**自由输入**，不限制格式
- 建议在学校内部制定统一的命名规范，确保数据一致性
- 查询时需要输入与数据库中完全一致的内容才能匹配

详细的数据模型说明请参考 `DATA_MODEL.md` 文件。

## 功能模块

### 1. 数据仪表盘
- 总学生数、优秀率、需改善人数、肥胖率统计
- 评分分布柱状图
- 指标完成情况雷达图
- 多学期趋势折线图
- BMI 分布饼图

### 2. 数据录入
- 学生基础信息录入
- 体测数据录入（支持性别联动）
- BMI 自动计算
- 批量 Excel 导入

### 3. 数据分析
- 多维度筛选（年级、班级、性别、日期）
- 各项指标平均分分析
- 性别分布分析
- BMI 分类分析
- 评分等级分布分析
- AI 智能分析与建议

### 4. 报告生成
- 个人报告
- 班级报告
- 年级报告
- PDF/Excel 导出

### 5. 系统设置
- 基本设置（学校信息、学年学期）
- 数据管理（导入、导出、备份、恢复）
- 用户管理（简化版）

## 性能优化

系统已实施以下性能优化措施：

### 前端优化
- ✅ 路由级代码分割（React.lazy）
- ✅ Chart.js 按需引入和集中配置
- ✅ Tailwind CSS 生产构建优化
- ✅ 图表渲染性能优化（memoization）
- ✅ Vite 构建优化（chunk splitting）

### 后端优化
- ✅ 数据库索引优化（studentId, semester, testDate 等）
- ✅ Prisma 查询优化（select 和 include）
- ✅ 分页查询优化
- ✅ 批量处理工具函数

## 常见问题

### 如何配置 AI 分析功能？

在 `server/.env` 文件中配置大模型 API：

```env
# OpenAI API
OPENAI_API_KEY=your_api_key
OPENAI_API_BASE=https://api.openai.com/v1

# 或使用国内大模型（如通义千问、文心一言等）
AI_MODEL_PROVIDER=qwen
AI_MODEL_API_KEY=your_api_key
```

### 如何导入示例数据？

```bash
cd server
npx prisma db seed
```

### 如何备份数据？

系统提供两种备份方式：
1. 通过系统设置页面的"数据备份"功能
2. 直接备份 SQLite 数据库文件：`server/prisma/dev.db`

### 如何切换到 PostgreSQL？

1. 修改 `server/prisma/schema.prisma`：
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. 更新 `server/.env`：
```env
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
```

3. 运行迁移：
```bash
npx prisma migrate dev
```

## 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范

- 遵循 ESLint 和 Prettier 配置
- 提交前运行 `npm run lint` 和 `npm run format`
- 编写清晰的提交信息

## 技术支持

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件至：support@example.com

## 许可证

ISC License

Copyright (c) 2024 学生体质健康评测系统开发团队

## 致谢

感谢所有为本项目做出贡献的开发者！

---

**注意**：本系统仅供学习和研究使用，请勿用于商业用途。
