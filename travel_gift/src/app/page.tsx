"use client";

import Link from "next/link";
import { useWizardStore } from "@/stores/wizard-store";
import { Step1Basic } from "@/components/wizard/Step1Basic";
import { Step2Style } from "@/components/wizard/Step2Style";
import { Step3Reveal } from "@/components/wizard/Step3Reveal";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { step } = useWizardStore();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg mx-auto">
        {/* 标题 */}
        <div className="text-center mb-8 relative">
          <Link
            href="/history"
            className="absolute right-0 top-0 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            📋 历史
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">🎁 旅行盲盒</h1>
          <p className="text-muted-foreground mt-2">
            拆出一段属于你的旅程
          </p>
        </div>

        {/* 步骤指示器 */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  s <= step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`w-12 h-0.5 transition-colors ${
                    s < step ? "bg-primary" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* 步骤内容 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {step === 1 && <Step1Basic />}
            {step === 2 && <Step2Style />}
            {step === 3 && <Step3Reveal />}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
