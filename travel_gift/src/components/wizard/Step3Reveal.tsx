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

type AnimPhase = "shaking" | "opening" | "drawing" | "flipping" | "revealed";

export function Step3Reveal() {
  const router = useRouter();
  const { inputs, route, setRoute, setGiftId, giftId, isGenerating, setIsGenerating, setStep, reset } = useWizardStore();
  const [phase, setPhase] = useState<AnimPhase>(route ? "revealed" : "shaking");
  const [error, setError] = useState<string | null>(null);

  const handleOpen = useCallback(() => setPhase("opening"), []);

  const handleConfettiDone = useCallback(async () => {
    // 立即显示抽卡（等待 API）
    setPhase("drawing");
    setIsGenerating(true); setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences: inputs.preferences, budget: inputs.budget, location: inputs.location, daysCount: inputs.daysCount, people: inputs.people }),
      });
      const json = await res.json();
      if (!json.success || !json.data) { setError(json.error || "生成失败"); setIsGenerating(false); setPhase("shaking"); return; }
      const newRoute = json.data;
      setRoute(newRoute); setGiftId(nanoid());
      addToHistory({ id: nanoid(), createdAt: Date.now(), inputs: { ...inputs }, route: newRoute } as Gift);
      setIsGenerating(false);
      // 翻转卡片
      setPhase("flipping");
    } catch { setError("网络错误"); setIsGenerating(false); setPhase("shaking"); }
  }, [inputs, setRoute, setGiftId, setIsGenerating]);

  const displayDays: RouteDay[] = route?.days && route.days.length > 0
    ? route.days
    : route ? [{ dayLabel: "Day 1", stops: route.stops }] : [];

  // 过滤掉 Amap 未找到的警告
  const filteredWarnings = route?.warnings?.filter((w: string) => !w.includes("未在高德地图找到")) || [];
  const filteredStops = route?.stops.filter((s) => s.amapFound !== false) || [];

  return (
    <div className="space-y-4">
      {/* 盲盒 */}
      {(phase === "shaking" || phase === "opening") && (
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

      {/* 抽卡（API等待时） */}
      <CardReveal phase={phase === "drawing" ? "drawing" : phase === "flipping" ? "flipping" : phase === "revealed" ? "done" : "idle"} route={route} inputs={inputs} onFlipComplete={() => setPhase("revealed")} />

      {/* 加载（fallback） */}
      {isGenerating && phase !== "drawing" && (
        <div className="text-center py-12">
          <span className="text-5xl animate-bounce">✈️</span>
          <p className="text-sm text-muted-foreground animate-pulse mt-4">正在为你绘制旅行路线...</p>
        </div>
      )}

      {/* 路线详情 */}
      {route && phase === "revealed" && (
        <motion.div className="space-y-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="text-center glass rounded-2xl py-3 px-4">
            <h2 className="text-xl font-extrabold">{route.title}</h2>
            <div className="flex justify-center gap-2 mt-2 flex-wrap">
              <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background:"rgba(126,200,227,0.2)", color:"#2C5F7A" }}>💰 ¥{route.totalBudget}</span>
              <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background:"rgba(142,212,176,0.2)", color:"#2C5F4A" }}>📅 {displayDays.length}天</span>
              <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background:"rgba(168,216,234,0.2)", color:"#2C5F7A" }}>📌 {route.stops.length}站</span>
            </div>
          </div>

          <DayTabs days={displayDays} />

          {filteredWarnings.length > 0 && (
            <div className="glass p-3 rounded-xl text-xs text-yellow-700">
              {filteredWarnings.map((w: string, i: number) => <p key={i}>⚠️ {w}</p>)}
            </div>
          )}
          {route.tips && <div className="glass p-3 rounded-xl text-xs text-muted-foreground">💡 {route.tips}</div>}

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
