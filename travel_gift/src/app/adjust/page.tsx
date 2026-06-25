"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/ui/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { MapView } from "@/components/route/MapView";
import { Button } from "@/components/ui/button";
import { useWizardStore } from "@/stores/wizard-store";
import type { RouteDay, RouteStop, PoiType } from "@/types";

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

  const [dragIdx, setDragIdx] = useState<{ stopIdx: number; dayIdx: number } | null>(null);
  const [newStopName, setNewStopName] = useState("");
  const [targetDay, setTargetDay] = useState(0);

  useEffect(() => {
    if (!route) { router.push("/"); return; }
    if (adjustedDays.length === 0) initAdjustedRoute();
  }, [route, adjustedDays.length, initAdjustedRoute, router]);

  if (!route) return null;

  const handleDragStart = (stopIdx: number, dayIdx: number) => setDragIdx({ stopIdx, dayIdx });
  const handleDrop = (toDay: number) => {
    if (!dragIdx) return;
    moveStop(dragIdx.stopIdx, dragIdx.dayIdx, toDay);
    setDragIdx(null);
  };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleAddStop = () => {
    const name = newStopName.trim();
    if (!name) return;
    const newStop: RouteStop = {
      name,
      poiType: "other" as PoiType,
      estimatedCost: 0,
      durationMinutes: 60,
      reason: "手动添加",
      startTime: "",
      endTime: "",
    };
    // 直接把 stop 加到目标天的 stops 中——通过 move 一个不存在的 stop...
    // 改用直接操作 adjustedDays
    const store = useWizardStore.getState();
    const days = [...store.adjustedDays];
    days[targetDay] = { ...days[targetDay], stops: [...days[targetDay].stops, newStop] };
    useWizardStore.setState({ adjustedDays: days });
    setNewStopName("");
  };

  const allStops: RouteStop[] = adjustedDays.flatMap((d) => d.stops);

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <AppHeader title="自由调节路线" subtitle={route.title} />
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => router.back()} className="text-xs text-muted-foreground hover:text-foreground">← 返回</button>
          <Link href="/history" className="text-xs text-muted-foreground hover:text-foreground">📋 历史</Link>
        </div>
      </div>
      <ProgressBar currentStep={4} />

      {/* 地图 */}
      {allStops.filter((s) => s.lat && s.lng).length > 0 && (
        <MapView stops={allStops} className="h-[200px]" />
      )}

      {/* 手动添加景点 */}
      <div className="flex gap-2 items-end">
        <div className="flex-1">
          <label className="text-xs text-muted-foreground mb-1 block">🔍 手动添加景点</label>
          <input
            type="text"
            placeholder="输入地点名称，如：西湖"
            value={newStopName}
            onChange={(e) => setNewStopName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddStop()}
            className="w-full px-3 py-2.5 rounded-xl border-2 border-border bg-white text-sm focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <select
          value={targetDay}
          onChange={(e) => setTargetDay(Number(e.target.value))}
          className="px-2 py-2.5 rounded-xl border-2 border-border bg-white text-xs focus:outline-none"
        >
          {adjustedDays.map((d, i) => (
            <option key={i} value={i}>{d.dayLabel}</option>
          ))}
        </select>
        <Button size="sm" onClick={handleAddStop} className="rounded-xl shrink-0">添加</Button>
      </div>

      {/* 拖拽排序 */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">📅 拖拽调整（拖动停靠点到目标天）</h2>
        {adjustedDays.map((day: RouteDay) => (
          <div
            key={day.dayLabel}
            className="rounded-2xl border-2 border-dashed p-4 space-y-2 transition-colors"
            style={{ borderColor: dragIdx ? "#E8955C" : "#EDE4DB", backgroundColor: dragIdx ? "#FFF5EE" : "#FAFAF9" }}
            onDrop={() => handleDrop(adjustedDays.indexOf(day))}
            onDragOver={handleDragOver}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">{day.dayLabel} · {day.stops.length}个停靠点</h3>
              {adjustedDays.length > 1 && (
                <button onClick={() => removeDay(adjustedDays.indexOf(day))} className="text-[10px] px-2 py-1 rounded-lg bg-red-100 text-red-600 hover:bg-red-200">删除</button>
              )}
            </div>
            {day.stops.length === 0 ? (
              <p className="text-xs text-muted-foreground py-3 text-center">拖放停靠点到此处</p>
            ) : (
              <div className="space-y-2">
                {day.stops.map((stop: RouteStop, stopIdx: number) => (
                  <div
                    key={`${stopIdx}-${stop.name}`}
                    draggable
                    onDragStart={() => handleDragStart(stopIdx, adjustedDays.indexOf(day))}
                    className={`flex items-center gap-3 p-3 rounded-xl border bg-white cursor-grab active:cursor-grabbing transition-all hover:shadow-md ${dragIdx?.stopIdx === stopIdx && dragIdx?.dayIdx === adjustedDays.indexOf(day) ? "opacity-40 scale-95" : ""}`}
                  >
                    <span className="text-muted-foreground text-lg shrink-0">≡</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{stop.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {stop.startTime && `${stop.startTime}-${stop.endTime}`} · {stop.durationMinutes}分钟
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addDay} className="w-full rounded-xl">+ 添加一天</Button>
      </div>

      {/* 底部 */}
      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={resetAdjustedRoute} className="flex-1 rounded-xl">← 恢复默认</Button>
        <Button onClick={() => router.push("/depart")} className="flex-1 rounded-xl">保存调整 →</Button>
      </div>
    </main>
  );
}
