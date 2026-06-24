"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MapView } from "@/components/route/MapView";
import { RouteTimeline } from "@/components/route/RouteTimeline";
import { Button } from "@/components/ui/button";
import { getHistory, addToHistory } from "@/lib/storage";
import type { Gift, RouteStop, RoutePlan } from "@/types";

export default function GiftDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [gift, setGift] = useState<Gift | null>(null);
  const [loading, setLoading] = useState(true);
  const [replacingIdx, setReplacingIdx] = useState<number | null>(null);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const history = getHistory();
    const found = history.find((g) => g.id === id);
    setGift(found || null);
    setLoading(false);
  }, [id]);

  // 删除节点
  const handleDelete = (index: number) => {
    if (!gift || gift.route.stops.length <= 3) return; // 最少3站
    const newStops = gift.route.stops.filter((_, i) => i !== index);
    const newRoute = { ...gift.route, stops: newStops };
    const newGift = { ...gift, route: newRoute };
    setGift(newGift);
    addToHistory(newGift); // 更新 localStorage
  };

  // 替换节点
  const handleReplace = async (index: number) => {
    if (!gift) return;
    setReplacingIdx(index);

    try {
      const res = await fetch("/api/replace-stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interests: gift.inputs.interests,
          location: gift.inputs.location,
          style: gift.inputs.style,
          prevStopName: index > 0 ? gift.route.stops[index - 1].name : undefined,
          nextStopName:
            index < gift.route.stops.length - 1
              ? gift.route.stops[index + 1].name
              : undefined,
        }),
      });

      const json = await res.json();
      if (!json.success || !json.data) {
        alert(json.error || "替换失败");
        setReplacingIdx(null);
        return;
      }

      // 更新本地
      const newStops = [...gift.route.stops];
      newStops[index] = {
        ...json.data,
        amapValidated: false,
      } as RouteStop;

      const newRoute: RoutePlan = {
        ...gift.route,
        stops: newStops,
        totalBudget: newStops.reduce((s, st) => s + st.estimatedCost, 0),
      };
      const newGift = { ...gift, route: newRoute };
      setGift(newGift);
      addToHistory(newGift);
    } catch {
      alert("网络错误");
    }
    setReplacingIdx(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-3xl animate-spin">🎲</div>
      </div>
    );
  }

  if (!gift) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
        <div className="text-6xl">🔍</div>
        <h2 className="text-xl font-semibold">路线未找到</h2>
        <Button onClick={() => router.push("/")} className="rounded-xl">
          返回首页
        </Button>
      </div>
    );
  }

  const mapStops = gift.route.stops.filter((s) => s.lat && s.lng);

  return (
    <main className="min-h-screen p-4 max-w-lg mx-auto space-y-6 pb-20">
      {/* 顶栏 */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="shrink-0"
        >
          ← 返回
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold truncate">{gift.route.title}</h1>
          <p className="text-xs text-muted-foreground">
            📍 {gift.inputs.location} · {gift.inputs.style}
          </p>
        </div>
        <Button
          variant={editMode ? "default" : "outline"}
          size="sm"
          onClick={() => setEditMode(!editMode)}
          className="rounded-lg text-xs"
        >
          {editMode ? "完成" : "编辑"}
        </Button>
      </div>

      {/* 地图 */}
      {mapStops.length > 0 && <MapView stops={gift.route.stops} />}

      {/* 时间线 */}
      <RouteTimeline route={gift.route} />

      {/* 编辑操作（编辑模式下显示） */}
      {editMode && (
        <div className="space-y-2 border-t pt-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">
            ✏️ 编辑路线 — 点击每站下方的按钮操作
          </h3>
          {gift.route.stops.map((stop, i) => (
            <div
              key={i}
              className="flex items-center gap-2 p-3 rounded-xl border bg-card"
            >
              <span className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0">
                {i + 1}
              </span>
              <span className="flex-1 text-sm truncate">{stop.name}</span>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs rounded-lg"
                onClick={() => handleReplace(i)}
                disabled={replacingIdx === i}
              >
                {replacingIdx === i ? "生成中..." : "换一个"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs text-destructive rounded-lg"
                onClick={() => handleDelete(i)}
                disabled={gift.route.stops.length <= 3}
              >
                删除
              </Button>
            </div>
          ))}
          {gift.route.stops.length <= 3 && (
            <p className="text-xs text-muted-foreground">
              最少需要 3 个停留点，无法继续删除
            </p>
          )}
        </div>
      )}
    </main>
  );
}
