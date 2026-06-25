"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useWizardStore } from "@/stores/wizard-store";
import { GiftBox } from "@/components/gift/GiftBox";
import { Confetti } from "@/components/gift/Confetti";
import { RouteCardReveal } from "@/components/gift/RouteCardReveal";
import { MapView } from "@/components/route/MapView";
import { Button } from "@/components/ui/button";
import { addToHistory } from "@/lib/storage";
import { nanoid } from "nanoid";
import type { RoutePlan, Gift, GenerateResponse } from "@/types";

type AnimPhase = "shaking" | "opening" | "revealing" | "revealed";

export function Step3Reveal() {
  const router = useRouter();
  const {
    inputs,
    route,
    setRoute,
    setGiftId,
    giftId,
    isGenerating,
    setIsGenerating,
    setStep,
    reset,
  } = useWizardStore();

  const [phase, setPhase] = useState<AnimPhase>(
    route ? "revealed" : "shaking"
  );
  const [error, setError] = useState<string | null>(null);

  const handleOpen = useCallback(() => {
    setPhase("opening");
  }, []);

  const handleConfettiDone = useCallback(async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: inputs.preferences,
          budget: inputs.budget,
          location: inputs.location,
          daysCount: inputs.daysCount,
          people: inputs.people,
        }),
      });

      const json: GenerateResponse = await res.json();

      if (!json.success || !json.data) {
        setError(json.error || "生成失败");
        setIsGenerating(false);
        setPhase("shaking");
        return;
      }

      const newRoute = json.data;
      const giftId = nanoid();

      setRoute(newRoute);
      setGiftId(giftId);

      // 存入历史
      const gift: Gift = {
        id: giftId,
        createdAt: Date.now(),
        inputs: { ...inputs },
        route: newRoute,
      };
      addToHistory(gift);

      setIsGenerating(false);
      setPhase("revealing");
    } catch {
      setError("网络错误，请检查网络后重试");
      setIsGenerating(false);
      setPhase("shaking");
    }
  }, [inputs, setRoute, setGiftId, setIsGenerating]);

  return (
    <div className="space-y-4">
      {/* 盲盒阶段 */}
      {(phase === "shaking" || phase === "opening") && !isGenerating && (
        <div className="text-center space-y-4">
          <p className="text-muted-foreground text-sm">
            为你定制的盲盒已准备就绪
          </p>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>📍 {inputs.location} | 📅 {inputs.daysCount}天</p>
            <p>👥 {inputs.people}人 | 💰 ¥{inputs.budget}</p>
          </div>

          <GiftBox phase={phase} onOpen={handleOpen} />

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 py-2 px-4 rounded-lg">
              {error}
            </p>
          )}

          <Button
            variant="ghost"
            onClick={reset}
            className="rounded-xl text-muted-foreground"
            size="sm"
          >
            ← 返回修改
          </Button>
        </div>
      )}

      {/* 撒花 */}
      <Confetti fire={phase === "opening"} onComplete={handleConfettiDone} />

      {/* 加载中 */}
      {isGenerating && (
        <div className="text-center py-12 space-y-4">
          {/* 天空背景 */}
          <div className="relative w-48 h-48 mx-auto">
            {/* 云朵 */}
            <span className="absolute top-3 left-2 text-4xl animate-pulse" style={{ animationDuration: "2.5s" }}>☁️</span>
            <span className="absolute top-8 right-3 text-3xl animate-pulse" style={{ animationDuration: "3s" }}>☁️</span>
            <span className="absolute bottom-10 left-1 text-2xl animate-pulse" style={{ animationDuration: "2s" }}>☁️</span>
            {/* 飞行的飞机 */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl animate-bounce">✈️</span>
            </div>
            {/* 山 */}
            <span className="absolute bottom-0 left-2 text-3xl">🏔️</span>
            <span className="absolute bottom-0 right-2 text-2xl">⛰️</span>
          </div>
          <p className="text-sm text-muted-foreground animate-pulse">
            正在为你绘制旅行路线...
          </p>
        </div>
      )}

      {/* 路线揭晓 */}
      {route &&
        (phase === "revealing" || phase === "revealed") &&
        !isGenerating && (
          <div className="space-y-6">
            <RouteCardReveal
              route={route}
              visible={
                phase === "revealing" || phase === "revealed"
              }
            />

            {/* 地图 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <MapView stops={route.stops} className="h-[250px]" />
            </motion.div>

            {/* 警告提示 */}
            {route.warnings && route.warnings.length > 0 && (
              <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-200 text-sm text-yellow-800">
                {route.warnings.map((w: string, i: number) => (
                  <p key={i}>⚠️ {w}</p>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Button
                onClick={() => router.push("/adjust")}
                className="w-full h-12 rounded-xl text-base"
              >
                调整路线 ✏️
              </Button>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    if (giftId) router.push(`/gift/${giftId}`);
                  }}
                  variant="outline"
                  className="flex-1 rounded-xl"
                >
                  查看详情 📋
                </Button>
                <Button
                  onClick={() => {
                    setRoute(null as unknown as RoutePlan);
                    setGiftId(null as unknown as string);
                    setStep(2);
                  }}
                  variant="outline"
                  className="flex-1 rounded-xl"
                >
                  换风格再来
                </Button>
              </div>
              <Button
                onClick={reset}
                variant="ghost"
                className="w-full rounded-xl text-muted-foreground"
                size="sm"
              >
                重新开始
              </Button>
            </div>
          </div>
        )}
    </div>
  );
}
