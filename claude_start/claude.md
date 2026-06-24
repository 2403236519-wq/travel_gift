# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述
书签管理应用 — 支持书签的创建、分类、搜索和展示。

## 技术栈（规划）
- 前端：Next.js 14 (App Router) + TypeScript + Tailwind CSS
- 后端：Next.js API Routes
- 数据库：Prisma + SQLite（开发环境）
- 部署：Vercel

## 当前状态
项目尚未初始化，暂无源代码。规划中的结构如下：

```
src/
├── app/              # Next.js App Router
│   ├── api/          # API Routes
│   ├── layout.tsx    # 根布局
│   └── page.tsx      # 首页
├── components/
│   ├── ui/           # 通用 UI 组件
│   └── features/     # 业务组件
├── lib/              # 工具函数、Prisma client、配置
├── prisma/           # Schema 和迁移文件
└── types/            # TypeScript 类型定义
```

## 编码约定
- 函数式组件 + React Hooks，组件文件 PascalCase（如 `BookmarkCard.tsx`）
- 工具函数 camelCase
- API 路由统一返回 `{ success: boolean, data?: any, error?: string }`
- 所有数据库操作通过 Prisma Client

## 注意事项
- SQLite 数据库文件 (`prisma/dev.db`) 和 `.env` 不提交到 Git
- 新功能先创建分支再开发
- `settings.json` 已配置允许 `npm`、`git`、`node` 命令，禁止 `rm -rf`
