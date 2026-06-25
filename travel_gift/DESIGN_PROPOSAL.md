# 🫧 Travel Gift UI 重设计提案 —「玻璃海」

## 设计理念

**玻璃拟态（Glassmorphism）+ 流动光晕**，灵感来自清晨海面的薄雾与曙光。

---

## 一、配色方案

```
主背景:     #EEF5F9 (浅蓝灰，像清晨天空)
卡片/面板:   rgba(255,255,255,0.45)   (半透白毛玻璃)
玻璃边框:    rgba(255,255,255,0.6)    (亮边)
蓝色强调:    #7EC8E3 (天空蓝，按钮/标签)
绿色强调:    #8ED4B0 (薄荷绿，成功/完成)
柔和阴影:    0 8px 32px rgba(126,200,227,0.18)
文字主色:    #2C3E50 (深蓝灰，代替纯黑)
文字辅色:    #6B8A9E (中蓝灰)
```

## 二、毛玻璃卡片

```css
.glass-card {
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(126, 200, 227, 0.15);
}
```

按钮：
```css
.glass-btn {
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 4px 16px rgba(126, 200, 227, 0.2);
}
.glass-btn:hover {
  background: rgba(126, 200, 227, 0.3);
  box-shadow: 0 6px 24px rgba(126, 200, 227, 0.35);
  transform: translateY(-1px);
}
```

## 三、动态背景

页面背后有缓慢移动的渐变光斑（用 CSS animation + radial-gradient）：
- 3 个半透明光球，蓝/绿/紫色
- 缓慢漂移（20s 一个循环）
- `filter: blur(80px)` 高斯模糊
- `opacity: 0.3`
- 营造"深海光斑"氛围

## 四、光晕与流动感

- 卡片悬停时边框发光：`box-shadow: 0 0 24px rgba(126,200,227,0.4)`
- 主要按钮有渐变流动：`background: linear-gradient(135deg, #7EC8E3, #8ED4B0, #7EC8E3)` 背景位置动画
- 进度条使用发光圆点 + 流动连线
- 输入框 focus 时外发光：`box-shadow: 0 0 0 4px rgba(126,200,227,0.25)`

## 五、字体系统

```
标题: font-weight 700, letter-spacing -0.02em
正文: font-weight 400, line-height 1.6
数字/代码: font-family 'SF Mono' / 'JetBrains Mono', monospace
```

整体字号偏大一点，留白更多，营造"呼吸感"。

## 六、五页统一结构

```
┌────────────────────────────────────┐
│         🌫️ 动态光斑背景            │
│  ┌──────────────────────────┐     │
│  │  🎁 AppHeader (毛玻璃)    │     │
│  ├──────────────────────────┤     │
│  │  ●─●─●─●─●  ProgressBar │     │
│  ├──────────────────────────┤     │
│  │                          │     │
│  │   毛玻璃卡片内容区         │     │
│  │   (半透白 + blur + 亮边) │     │
│  │                          │     │
│  ├──────────────────────────┤     │
│  │   毛玻璃按钮              │     │
│  └──────────────────────────┘     │
└────────────────────────────────────┘
```

## 七、特殊页面动画

| 页面 | 动画 |
|------|------|
| 首页 Landing | 光斑缓慢移动 + 标题字体重叠渐变 |
| 拆盲盒 Step3 | 玻璃礼盒摇晃 + 光晕脉冲 + 蓝色粒子撒花 |
| 路线揭晓 | 卡片从雾中浮现 (blur→0 + opacity) |
| 地图 | 地图容器毛玻璃边框发光 |
| 出发页 | 庆祝光晕爆发动画 |

## 八、交互细节

- 所有按钮 hover: 轻微上浮 + 发光增强
- 输入框 focus: 蓝光外晕
- 卡片 hover: 边框亮度增加 + 阴影加深
- 页面切换: 毛玻璃溶解过渡 (blur + opacity)
- 拖拽时: 目标区域发光提示

---

## 实施步骤

1. 重写 globals.css 配色变量
2. 添加动态光斑背景组件 (AnimatedBackground)
3. 重写所有卡片/按钮为毛玻璃样式
4. 统一 AppHeader 为半透明
5. 调整 ProgressBar 为发光风格
6. 逐页微调间距与动画
