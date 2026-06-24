"use client";

import Link from "next/link";
import { useWizardStore } from "@/stores/wizard-store";
import { AppHeader } from "@/components/ui/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Step1Basic } from "@/components/wizard/Step1Basic";
import { Step2Style } from "@/components/wizard/Step2Style";
import { Step3Reveal } from "@/components/wizard/Step3Reveal";
import { motion, AnimatePresence } from "framer-motion";

const STEP_TITLES: Record<number, string> = {
  1: "定制你的旅行盲盒",
  2: "选择旅行风格",
  3: "拆开你的盲盒",
};

export default function Home() {
  const { step } = useWizardStore();

  // 三步向导映射到总进度：step1=进度1, step2=进度2, step3且生成前=进度3, step3已生成=进度3
  const progressStep = step;

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto space-y-6">
      {/* 统一顶栏 */}
      <div className="flex items-center justify-between">
        <AppHeader
          title={STEP_TITLES[step]}
          subtitle="旅行盲盒 · 未知即惊喜"
        />
        <Link
          href="/history"
          className="shrink-0 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          📋 历史
        </Link>
      </div>

      {/* 进度条 */}
      <ProgressBar currentStep={progressStep} />

      {/* 步骤内容 */}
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
