"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useWizardStore } from "@/stores/wizard-store";
import { GiftBox } from "@/components/gift/GiftBox";
import { Confetti } from "@/components/gift/Confetti";
import { CardReveal } from "@/components/gift/CardReveal";
import { DayTabs } from "@/components/route/DayTabs";
import { Button } from "@/components/ui/button";
import { addToHistory } from "@/lib/storage";
import { nanoid } from "nanoid";
import type { RoutePlan, Gift, RouteDay } from "@/types";

type AnimPhase = "shaking" | "opening" | "card" | "revealed";

export function Step3Reveal() {
  const router = useRouter();
  const { inputs, route, setRoute, setGiftId, giftId, isGenerating, setIsGenerating, setStep, reset } = useWizardStore();
  const [phase, setPhase] = useState<AnimPhase>(route ? "revealed" : "shaking");
  const [error, setError] = useState<string | null>(null);

  const handleOpen = useCallback(() => setPhase("opening"), []);

  const handleConfettiDone = useCallback(async () => {
    setIsGenerating(true); setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences: inputs.preferences, budget: inputs.budget, location: inputs.location, daysCount: inputs.daysCount, people: inputs.people }),
      });
      const json = await res.json();
      if (!json.success || !json.data) { setError(json.error || "生成失败"); setIsGenerating(false); setPhase("shaking"); return; }
      const newRoute = json.data;
      const gid = nanoid();
      setRoute(newRoute); setGiftId(gid);
      addToHistory({ id: gid, createdAt: Date.now(), inputs: { ...inputs }, route: newRoute } as Gift);
      setIsGenerating(false);
      setPhase("card");
    } catch { setError("网络错误"); setIsGenerating(false); setPhase("shaking"); }
  }, [inputs, setRoute, setGiftId, setIsGenerating]);

  const displayDays: RouteDay[] = route?.days && route.days.length > 0
    ? route.days
    : route ? [{ dayLabel: "Day 1", stops: route.stops }] : [];

  return (
    <div className="space-y-4">
      {/* 盲盒阶段 */}
      {(phase === "shaking" || phase === "opening") && !isGenerating && (
        <div className="text-center space-y-4">
          <div className="text-sm text-muted-foreground">
            <p>📍 {inputs.location} · 📅 {inputs.daysCount}天 · 👥 {inputs.people}人 · 💰 ¥{inputs.budget}</p>
          </div>
          <GiftBox phase={phase} onOpen={handleOpen} />
          {error && <p className="text-sm text-destructive bg-destructive/10 py-2 px-4 rounded-xl">{error}</p>}
          <Button variant="ghost" onClick={reset} className="rounded-xl text-muted-foreground" size="sm">← 返回修改</Button>
        </div>
      )}
      <Confetti fire={phase === "opening"} onComplete={handleConfettiDone} />

      {/* 加载 */}
      {isGenerating && (
        <div className="text-center py-12 space-y-4">
          <div className="relative w-40 h-40 mx-auto">
            <span className="absolute top-2 left-1 text-3xl animate-pulse" style={{ animationDuration: "2.5s" }}>☁️</span>
            <span className="absolute top-6 right-2 text-2xl animate-pulse" style={{ animationDuration: "3s" }}>☁️</span>
            <span className="absolute inset-0 flex items-center justify-center text-5xl animate-bounce">✈️</span>
          </div>
          <p className="text-sm text-muted-foreground animate-pulse">正在为你绘制旅行路线...</p>
        </div>
      )}

      {/* 抽卡动画 */}
      <CardReveal visible={phase === "card"} onComplete={() => setPhase("revealed")} />

      {/* 路线揭晓 —— 按天展示 */}
      {route && phase === "revealed" && !isGenerating && (
        <motion.div className="space-y-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {/* 标题 */}
          <div className="text-center glass rounded-2xl py-3 px-4">
            <h2 className="text-xl font-extrabold">{route.title}</h2>
            <div className="flex justify-center gap-2 mt-2 flex-wrap">
              <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: "rgba(126,200,227,0.2)", color: "#2C5F7A" }}>💰 ¥{route.totalBudget}</span>
              <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: "rgba(142,212,176,0.2)", color: "#2C5F4A" }}>📅 {displayDays.length}天</span>
              <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: "rgba(168,216,234,0.2)", color: "#2C5F7A" }}>📌 {route.stops.length}站</span>
            </div>
          </div>

          {/* 按天切换路线 + 地图 */}
          <DayTabs days={displayDays} />

          {/* 警告 */}
          {route.warnings && route.warnings.length > 0 && (
            <div className="glass p-3 rounded-xl text-xs text-yellow-700">
              {route.warnings.map((w: string, i: number) => <p key={i}>⚠️ {w}</p>)}
            </div>
          )}
          {route.tips && (
            <div className="glass p-3 rounded-xl text-xs text-muted-foreground">
              💡 {route.tips}
            </div>
          )}

          {/* 底部按钮 */}
          <div className="space-y-2">
            <button onClick={() => router.push("/adjust")} className="btn-glow w-full h-12 text-base rounded-2xl">调整路线 ✏️</button>
            <div className="flex gap-2">
              <button onClick={() => { if (giftId) router.push(`/gift/${giftId}`); }} className="glass-btn flex-1 h-11 rounded-2xl text-sm font-medium">查看详情 📋</button>
              <button onClick={() => { setRoute(null as unknown as RoutePlan); setGiftId(null as unknown as string); setStep(2); }} className="glass-btn flex-1 h-11 rounded-2xl text-sm font-medium">换风格再来</button>
            </div>
            <button onClick={reset} className="glass-btn w-full h-11 rounded-2xl text-sm text-muted-foreground">重新开始</button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
