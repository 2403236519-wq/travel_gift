"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/ui/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/button";
import { useWizardStore } from "@/stores/wizard-store";
import type { RouteDay, RouteStop } from "@/types";

export default function AdjustPage() {
  const router = useRouter();
  const {
    route,
    adjustedDays,
    initAdjustedRoute,
    moveStop,
    addDay,
    removeDay,
    resetAdjustedRoute,
  } = useWizardStore();

  const [dragIdx, setDragIdx] = useState<{
    stopIdx: number;
    dayIdx: number;
  } | null>(null);
  const [foodPref, setFoodPref] = useState(50); // 0=景点, 100=美食
  const [pacePref, setPacePref] = useState(50); // 0=悠闲, 100=紧凑

  useEffect(() => {
    if (!route) {
      router.push("/");
      return;
    }
    if (adjustedDays.length === 0) {
      initAdjustedRoute();
    }
  }, [route, adjustedDays.length, initAdjustedRoute, router]);

  if (!route) return null;

  const handleDragStart = (stopIdx: number, dayIdx: number) => {
    setDragIdx({ stopIdx, dayIdx });
  };

  const handleDrop = (toDay: number) => {
    if (!dragIdx) return;
    moveStop(dragIdx.stopIdx, dragIdx.dayIdx, toDay);
    setDragIdx(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const allStops: RouteStop[] = adjustedDays.flatMap((d: { stops: RouteStop[] }) => d.stops);

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <AppHeader title="自由调节路线" subtitle={route.title} />
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => router.back()} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            ← 返回
          </button>
          <Link href="/history" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            📋 历史
          </Link>
        </div>
      </div>
      <ProgressBar currentStep={4} />

      {/* 拖拽排序区域 */}
      <div className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground">
          📅 拖拽调整日程（拖动停靠点到目标天）
        </h2>

        {adjustedDays.map((day: RouteDay) => (
          <div
            key={day.dayLabel}
            className="rounded-2xl border-2 border-dashed p-4 space-y-2 transition-colors"
            style={{
              borderColor: dragIdx ? "#f59e0b" : "#e5e7eb",
              backgroundColor: dragIdx ? "#fffbeb" : "#fafaf9",
            }}
            onDrop={() => handleDrop(adjustedDays.indexOf(day))}
            onDragOver={handleDragOver}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                {day.dayLabel} · {day.stops.length}个停靠点
              </h3>
              <div className="flex gap-1">
                {adjustedDays.length > 1 && (
                  <button
                    onClick={() => removeDay(adjustedDays.indexOf(day))}
                    className="text-[10px] px-2 py-1 rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                  >
                    删除
                  </button>
                )}
              </div>
            </div>

            {day.stops.length === 0 ? (
              <p className="text-xs text-muted-foreground py-3 text-center">
                拖放停靠点到此处
              </p>
            ) : (
              <div className="space-y-2">
                {day.stops.map((stop: RouteStop, stopIdx: number) => (
                  <div
                    key={`${stopIdx}-${stop.name}`}
                    draggable
                    onDragStart={() => handleDragStart(stopIdx, adjustedDays.indexOf(day))}
                    className={`flex items-center gap-3 p-3 rounded-xl border bg-white cursor-grab active:cursor-grabbing transition-all hover:shadow-md ${
                      dragIdx?.stopIdx === stopIdx &&
                      dragIdx?.dayIdx === adjustedDays.indexOf(day)
                        ? "opacity-40 scale-95"
                        : ""
                    }`}
                  >
                    <span className="text-muted-foreground text-lg shrink-0">
                      ≡
                    </span>
                    <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">
                      {allStops.indexOf(stop) + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {stop.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        ⏱ {stop.durationMinutes}分钟 · 💰 ¥
                        {stop.estimatedCost}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        <Button
          variant="outline"
          size="sm"
          onClick={addDay}
          className="w-full rounded-xl text-muted-foreground"
        >
          + 添加一天
        </Button>
      </div>

      {/* 偏好调整 */}
      <div className="space-y-4 p-4 rounded-2xl bg-white border">
        <h2 className="text-sm font-medium text-muted-foreground">
          🎚️ 偏好微调
        </h2>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>🏛️ 景点导向</span>
            <span className="font-medium text-foreground">
              {foodPref > 50 ? "🍽️" : "🏛️"}{" "}
              {foodPref > 66 ? "美食" : foodPref > 33 ? "均衡" : "景点"}
            </span>
            <span>🍽️ 美食导向</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={foodPref}
            onChange={(e) => setFoodPref(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #6366f1 ${foodPref}%, #f59e0b ${foodPref}%)`,
              accentColor: "#f59e0b",
            }}
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>☕ 悠闲节奏</span>
            <span className="font-medium text-foreground">
              {pacePref > 50 ? "⚡" : "☕"}{" "}
              {pacePref > 66 ? "特种兵" : pacePref > 33 ? "适中" : "慢生活"}
            </span>
            <span>⚡ 紧凑特种兵</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={pacePref}
            onChange={(e) => setPacePref(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #10b981 ${pacePref}%, #ef4444 ${pacePref}%)`,
              accentColor: "#ef4444",
            }}
          />
        </div>
      </div>

      {/* 底部 */}
      <div className="flex gap-3 pt-2">
        <Button
          variant="outline"
          onClick={resetAdjustedRoute}
          className="flex-1 rounded-xl"
        >
          ← 恢复默认
        </Button>
        <Button
          onClick={() => router.push("/depart")}
          className="flex-1 rounded-xl"
        >
          保存调整 →
        </Button>
      </div>
    </main>
  );
}
