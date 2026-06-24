"use client";

import { useState } from "react";
import Link from "next/link";
import { useWizardStore } from "@/stores/wizard-store";
import { AppHeader } from "@/components/ui/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Step1Basic } from "@/components/wizard/Step1Basic";
import { Step2Style } from "@/components/wizard/Step2Style";
import { Step3Reveal } from "@/components/wizard/Step3Reveal";
import { Button } from "@/components/ui/button";
import { WaveBottom } from "@/components/ui/WaveDecoration";
import { motion, AnimatePresence } from "framer-motion";

const STEP_TITLES: Record<number, string> = {
  1: "定制你的旅行盲盒",
  2: "选择旅行风格",
  3: "拆开你的盲盒",
};

const STYLE_PREVIEWS = [
  { emoji: "🎲", label: "随机惊喜", desc: "交给命运安排" },
  { emoji: "📸", label: "拍照吃货", desc: "美食与大片兼得" },
  { emoji: "🌙", label: "夜景微醺", desc: "城市夜色漫游" },
  { emoji: "🏠", label: "室内回血", desc: "展馆咖啡闲逛" },
  { emoji: "🚶", label: "散步疗愈", desc: "公园街区漫步" },
];

export default function Home() {
  const [started, setStarted] = useState(false);
  const { step } = useWizardStore();

  // ========== 首页 Landing ==========
  if (!started) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 max-w-lg mx-auto relative overflow-hidden">
        {/* 装饰 */}
        <div className="absolute top-6 left-4 text-3xl opacity-30 pointer-events-none">🏔️</div>
        <div className="absolute top-10 right-6 text-2xl opacity-25 pointer-events-none">🌊</div>
        <div className="absolute bottom-24 left-6 text-2xl opacity-25 pointer-events-none">🏝️</div>
        <div className="absolute bottom-32 right-4 text-3xl opacity-20 pointer-events-none">⛵</div>
        <WaveBottom />

        <motion.div
          className="text-center space-y-10 w-full relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* 主标题 */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3">
              <span className="text-4xl">🎁</span>
              <h1 className="text-5xl font-extrabold tracking-tight gradient-text">
                Travel Gift
              </h1>
            </div>
            <p className="text-base text-muted-foreground tracking-wide">
              旅行盲盒 · 未知即惊喜
            </p>
          </div>

          {/* 风格预览卡片 */}
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {STYLE_PREVIEWS.slice(0, 3).map((s) => (
                <div
                  key={s.label}
                  className="p-4 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-shadow text-center"
                >
                  <div className="text-3xl mb-1">{s.emoji}</div>
                  <div className="text-sm font-semibold text-foreground">{s.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.desc}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 max-w-[68%] mx-auto">
              {STYLE_PREVIEWS.slice(3, 5).map((s) => (
                <div
                  key={s.label}
                  className="p-4 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-shadow text-center"
                >
                  <div className="text-3xl mb-1">{s.emoji}</div>
                  <div className="text-sm font-semibold text-foreground">{s.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA 按钮 */}
          <Button
            onClick={() => setStarted(true)}
            className="w-full h-14 text-lg rounded-2xl font-semibold tracking-wide"
            style={{
              background: "linear-gradient(135deg, #E8955C, #D4734A)",
              boxShadow: "0 8px 30px rgba(232, 149, 92, 0.35)",
            }}
          >
            开始我的旅行盲盒 →
          </Button>

          {/* 底部计数 */}
          <p className="text-sm text-muted-foreground">
            🎉 已有 <span className="font-bold text-foreground">12,804</span> 人拆过盲盒
          </p>
        </motion.div>
      </main>
    );
  }

  // ========== 向导流程 ==========
  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <AppHeader
          title={STEP_TITLES[step]}
          subtitle="旅行盲盒 · 未知即惊喜"
        />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStarted(false)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            ← 首页
          </button>
          <Link
            href="/history"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            📋 历史
          </Link>
        </div>
      </div>

      <ProgressBar currentStep={step} />

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
        >
          {step === 1 && <Step1Basic />}
          {step === 2 && <Step2Style />}
          {step === 3 && <Step3Reveal />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
