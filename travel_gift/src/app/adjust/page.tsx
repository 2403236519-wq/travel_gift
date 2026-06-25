"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/ui/AppHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { MapView } from "@/components/route/MapView";
import { Button } from "@/components/ui/button";
import { useWizardStore } from "@/stores/wizard-store";
import type { RouteDay, RouteStop, PoiType } from "@/types";

interface AmapSuggestion {
  name: string;
  address: string;
  location: string; // "lng,lat"
}

export default function AdjustPage() {
  const router = useRouter();
  const {
    route,
    adjustedDays,
    initAdjustedRoute,
    moveStop,
    addStopToDay,
    addDay,
    removeDay,
    resetAdjustedRoute,
    recalcTimes,
  } = useWizardStore();

  const [dragIdx, setDragIdx] = useState<{ stopIdx: number; dayIdx: number } | null>(null);
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<AmapSuggestion[]>([]);
  const [targetDay, setTargetDay] = useState(0);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!route) { router.push("/"); return; }
    if (adjustedDays.length === 0) initAdjustedRoute();
  }, [route, adjustedDays.length, initAdjustedRoute, router]);

  // 高德搜索
  const doSearch = useCallback(async (keyword: string) => {
    if (keyword.length < 1) { setSuggestions([]); return; }
    setSearching(true);
    try {
      const res = await fetch(`/api/amap/poi?keyword=${encodeURIComponent(keyword)}&city=${useWizardStore.getState().inputs.location || ""}`);
      const json = await res.json();
      if (json.success && json.data) {
        setSuggestions(json.data.map((p: Record<string, unknown>) => ({
          name: p.name as string,
          address: p.address as string,
          location: p.location as string,
        })));
      } else {
        setSuggestions([]);
      }
    } catch { setSuggestions([]); }
    setSearching(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(searchText), 300);
    return () => clearTimeout(timer);
  }, [searchText, doSearch]);

  if (!route) return null;

  const handleAdd = (item: AmapSuggestion) => {
    const [lng, lat] = item.location.split(",").map(Number);
    const stop: RouteStop = {
      name: item.name,
      poiType: "other" as PoiType,
      estimatedCost: 0,
      durationMinutes: 60,
      reason: item.address || "手动添加",
      startTime: "",
      endTime: "",
      lat, lng,
      amapValidated: true,
      amapFound: true,
    };
    addStopToDay(stop, targetDay);
    recalcTimes();
    setSearchText("");
    setSuggestions([]);
  };

  const handleMove = (stopIdx: number, fromDay: number, toDay: number) => {
    moveStop(stopIdx, fromDay, toDay);
    recalcTimes();
  };

  const handleRemove = (dayIndex: number) => {
    removeDay(dayIndex);
    recalcTimes();
  };

  const handleReset = () => {
    resetAdjustedRoute();
    recalcTimes();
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

      {/* 搜索添加景点 */}
      <div className="space-y-2">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <label className="text-xs text-muted-foreground mb-1 block">🔍 在地图上搜索并添加景点</label>
            <input
              type="text"
              placeholder="输入地点名称，如：西湖"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-border bg-white text-sm focus:outline-none focus:border-primary transition-colors"
            />
            {searching && <span className="absolute right-3 top-9 text-xs text-muted-foreground animate-pulse">搜索中...</span>}
          </div>
          <select value={targetDay} onChange={(e) => setTargetDay(Number(e.target.value))}
            className="px-2 py-2.5 rounded-xl border-2 border-border bg-white text-xs focus:outline-none">
            {adjustedDays.map((d, i) => <option key={i} value={i}>{d.dayLabel}</option>)}
          </select>
        </div>
        {/* 搜索结果下拉 */}
        {suggestions.length > 0 && (
          <div className="bg-white border rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y">
            {suggestions.map((item, i) => (
              <button key={i} onClick={() => handleAdd(item)}
                className="w-full text-left px-3 py-2.5 hover:bg-muted transition-colors text-sm">
                <span className="font-medium">{item.name}</span>
                <span className="text-xs text-muted-foreground ml-2">{item.address}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 拖拽排序 */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">📅 拖拽日程（拖动停靠点到目标天，时间自动重算）</h2>
        {adjustedDays.map((day: RouteDay) => (
          <div key={day.dayLabel}
            className="rounded-2xl border-2 border-dashed p-4 space-y-2 transition-colors"
            style={{ borderColor: dragIdx ? "#E8955C" : "#EDE4DB", backgroundColor: dragIdx ? "#FFF5EE" : "#FAFAF9" }}
            onDrop={() => { const di = adjustedDays.indexOf(day); if (dragIdx) handleMove(dragIdx.stopIdx, dragIdx.dayIdx, di); setDragIdx(null); }}
            onDragOver={(e) => e.preventDefault()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">{day.dayLabel} · {day.stops.length}站</h3>
              {adjustedDays.length > 1 && (
                <button onClick={() => handleRemove(adjustedDays.indexOf(day))}
                  className="text-[10px] px-2 py-1 rounded-lg bg-red-100 text-red-600 hover:bg-red-200">删除</button>
              )}
            </div>
            {day.stops.length === 0 ? (
              <p className="text-xs text-muted-foreground py-3 text-center">拖放停靠点到此处或在上方搜索添加</p>
            ) : (
              <div className="space-y-1.5">
                {day.stops.map((stop: RouteStop, si: number) => (
                  <div key={`${si}-${stop.name}`} draggable
                    onDragStart={() => setDragIdx({ stopIdx: si, dayIdx: adjustedDays.indexOf(day) })}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border bg-white cursor-grab active:cursor-grabbing transition-all hover:shadow-sm ${dragIdx?.stopIdx === si && dragIdx?.dayIdx === adjustedDays.indexOf(day) ? "opacity-30" : ""}`}
                  >
                    <span className="text-muted-foreground shrink-0">≡</span>
                    <span className="text-[10px] font-mono text-muted-foreground w-14 shrink-0">{stop.startTime}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{stop.name}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{stop.durationMinutes}m</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addDay} className="w-full rounded-xl">+ 添加一天</Button>
      </div>

      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={handleReset} className="flex-1 rounded-xl">← 恢复默认</Button>
        <Button onClick={() => router.push("/depart")} className="flex-1 rounded-xl">保存调整 →</Button>
      </div>
    </main>
  );
}
