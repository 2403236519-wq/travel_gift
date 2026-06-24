"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/ui/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/Toast";
import { useWizardStore } from "@/stores/wizard-store";
import { formatCurrency } from "@/lib/utils";

export default function DepartPage() {
  const router = useRouter();
  const { show } = useToast();
  const { route, inputs, adjustedDays, reset } = useWizardStore();

  useEffect(() => {
    if (!route) {
      router.push("/");
    }
  }, [route, router]);

  if (!route) return null;

  const totalStops =
    adjustedDays.length > 0
      ? adjustedDays.reduce((s: number, d: { stops: unknown[] }) => s + d.stops.length, 0)
      : route.stops.length;

  const totalDays =
    adjustedDays.length > 0 ? adjustedDays.length : 1;

  const handleSave = () => {
    show("路线已保存到本地 📋");
  };

  const handleShare = async () => {
    const text = `🎁 我拆出了一条旅行盲盒路线！

📍 ${route.title}
🏙️ ${inputs.location} · ${inputs.daysCount}天
📅 ${totalDays}天 · ${totalStops}个打卡点
💰 预估 ${formatCurrency(route.totalBudget)}

来看看 → ${window.location.origin}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: route.title, text });
      } catch {
        // 用户取消
      }
    } else {
      await navigator.clipboard.writeText(text);
      show("链接已复制到剪贴板 📋");
    }
  };

  const handleRestart = () => {
    reset();
    router.push("/");
  };

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto">
      <motion.div
        className="space-y-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="flex items-center justify-between">
          <AppHeader title="出发！" subtitle="一切就绪" />
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => router.back()} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              ← 返回
            </button>
            <Link href="/history" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              📋 历史
            </Link>
          </div>
        </div>
        <ProgressBar currentStep={5} />

        {/* 庆祝 */}
        <motion.div
          className="text-center py-6"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            damping: 10,
            stiffness: 200,
            delay: 0.3,
          }}
        >
          <div className="text-7xl">🎉</div>
          <h2 className="text-2xl font-bold mt-4">一切就绪，出发吧！</h2>
          <p className="text-muted-foreground text-sm mt-2">
            你的专属路线已经准备好了
          </p>
        </motion.div>

        {/* 路线摘要卡片 */}
        <motion.div
          className="rounded-2xl bg-white border shadow-sm p-5 space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="font-bold text-lg">{route.title}</h3>

          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-medium">
              📅 {totalDays}天
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">
              💰 {formatCurrency(route.totalBudget)}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 text-xs font-medium">
              🎯 {inputs.preferences.slice(0, 2).join("·")}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-green-50 text-green-700 text-xs font-medium">
              📌 {totalStops}个打卡点
            </span>
          </div>

          {route.tips && (
            <p className="text-xs text-muted-foreground border-t pt-3">
              💡 {route.tips}
            </p>
          )}
        </motion.div>

        {/* 操作按钮 */}
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Button
            onClick={handleSave}
            className="w-full h-12 rounded-xl text-base"
          >
            📋 保存路线
          </Button>
          <Button
            onClick={handleShare}
            variant="outline"
            className="w-full h-12 rounded-xl text-base"
          >
            📤 分享给朋友
          </Button>
          <Button
            onClick={handleRestart}
            variant="ghost"
            className="w-full h-12 rounded-xl text-base text-muted-foreground"
          >
            🔄 再来一次
          </Button>
        </motion.div>
      </motion.div>
    </main>
  );
}
