# CLAUDE.md

## 项目概述

Travel Gift（旅行盲盒）是一个 Web 应用，用户输入兴趣、预算、出发地点、人数和风格后，像拆礼物一样获得一条随机但合理的本地出行路线。

- **类型**：课程作业，全栈 Web 网站
- **部署**：Vercel（免费层）
- **语言**：界面中文，代码/注释中英混合

## 核心交互流程

```
首页（三步向导，无页面跳转）
  Step 1 → 选择兴趣标签 + 预算 + 出发地点 + 人数
  Step 2 → 选择旅行风格（文艺/探险/悠闲/潮玩）
  Step 3 → 点击拆盲盒 → 动画 → 展示路线卡片 + 地图
```

## 技术栈

| 层面 | 选型 | 版本 |
|------|------|------|
| 框架 | Next.js (App Router, Turbopack) | 16.2.x |
| UI | React | 19.2.x |
| 语言 | TypeScript | 5.x |
| 样式 | Tailwind CSS | 4.x |
| 组件 | shadcn/ui + Radix | latest |
| 动画 | Framer Motion | 12.x |
| 撒花 | canvas-confetti | 1.9.x |
| 地图 | @amap/amap-jsapi-loader | 1.0.x |
| 状态管理 | Zustand | 5.x |
| 请求/缓存 | TanStack Query | 5.x |
| 校验 | Zod | 3.x |
| AI SDK | ai + @ai-sdk/openai | 4.x + 1.x |
| ID 生成 | nanoid | 5.x |
| 工具 | clsx + tailwind-merge | — |

## 目录结构

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # 根布局 + QueryClientProvider
│   ├── page.tsx                  # 首页（三步向导容器）
│   ├── globals.css               # Tailwind + shadcn 主题变量
│   ├── gift/[id]/page.tsx        # 路线详情/编辑页
│   ├── history/page.tsx          # 历史记录页
│   └── api/
│       ├── generate/route.ts     # POST 核心生成（DeepSeek + 高德）
│       ├── replace-stop/route.ts # POST 替换单个节点
│       └── amap/poi/route.ts     # GET 地点搜索建议
├── components/
│   ├── providers.tsx             # TanStack Query Provider 包装
│   ├── wizard/                   # 三步向导
│   │   ├── Step1Basic.tsx        # 兴趣/预算/地点/人数
│   │   ├── Step2Style.tsx        # 风格四选一
│   │   └── Step3Reveal.tsx       # 盲盒展示 → 路线结果
│   ├── gift/                     # 盲盒相关（GiftBox, Confetti, RouteCard）
│   ├── route/                    # 路线展示（RouteTimeline, MapView, StopCard）
│   └── ui/                       # shadcn/ui 组件（button 等）
├── stores/
│   └── wizard-store.ts           # Zustand：三步向导状态 + 路线数据
├── lib/
│   ├── utils.ts                  # cn(), formatCurrency/formatDuration/formatDistance
│   ├── storage.ts                # localStorage 读写（历史+收藏）
│   ├── ai.ts                     # DeepSeek 调用 + Zod Schema（待建）
│   └── amap.ts                   # 高德 API 封装（待建）
└── types/
    └── index.ts                  # 全部 TypeScript 类型定义
```

## 核心类型（src/types/index.ts）

- **WizardInputs** — 用户输入：`{ interests, budget, location, people, style }`
- **RouteStop** — 单站：`{ name, poiType, estimatedCost, durationMinutes, reason, lat?, lng?, amapValidated?, warning? }`
- **RoutePlan** — DeepSeek 返回：`{ title, stops[], totalBudget, totalDistance?, tips?, warnings[] }`
- **Gift** — 完整盲盒：`{ id, createdAt, inputs, route }`
- **StoredData** — localStorage 结构：`{ version, history[], bookmarks[] }`

## Zustand Store（src/stores/wizard-store.ts）

唯一的全局 store，管理三步向导：
- `step` / `nextStep()` / `prevStep()` / `reset()` —— 步骤导航
- `inputs` + 五个 `set*` 方法 —— 用户输入
- `route` / `giftId` / `isGenerating` —— 生成结果
- `reset()` 回到 Step 1 清空所有状态

## API 设计

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/generate` | POST | Zod 校验 → DeepSeek 生成 → 高德校验 → 返回 RoutePlan |
| `/api/replace-stop` | POST | 携带前后站上下文 → DeepSeek 生成单站 → 高德校验 |
| `/api/amap/poi` | GET | 高德 POI 搜索（输入框自动补全）|

## 环境变量（.env.local）

```
DEEPSEEK_API_KEY=    # DeepSeek API Key（OpenAI 兼容协议）
AMAP_WEB_API_KEY=    # 高德 Web 服务 Key（服务端 POI 搜索/路径规划）
AMAP_JS_API_KEY=     # 高德 JS API Key（浏览器地图渲染）
```

## 设计原则

1. **无数据库**：历史记录和收藏用 localStorage 存储，最多 20 条
2. **无用户系统**：匿名使用，无需注册登录
3. **三步一体**：整个流程在首页 `/` 完成，AnimatePresence 过渡
4. **盲盒仪式感优先**：摇晃礼盒 → 点击拆开 → 撒花 → 卡片揭晓，逐步实现
5. **校验后不删除**：高德 POI 未找到时标记 warning，让用户决定是否替换
6. **大等于 50% POI 未找到**：自动重试 DeepSeek（更严格 prompt）

## 当前开发状态

- Step 1 组件完成（兴趣/预算/地点/人数选择）
- Step 2 组件完成（风格四选一）
- Step 3 骨架完成（emoji 占位，真实 GiftBox 待实现）
- API 路由文件尚未实现
- 高德地图集成尚未实现
- 路线编辑功能尚未实现
