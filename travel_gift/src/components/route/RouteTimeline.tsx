"use client";

import type { RoutePlan } from "@/types";
import { StopCard } from "./StopCard";
import { formatCurrency, formatDuration } from "@/lib/utils";

interface RouteTimelineProps {
  route: RoutePlan;
}

export function RouteTimeline({ route }: RouteTimelineProps) {
  const totalTime = route.stops.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );

  return (
    <div className="space-y-4">
      {/* 概览卡片 */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 rounded-xl bg-amber-50 text-center">
          <div className="text-lg font-bold text-amber-700">
            {formatCurrency(route.totalBudget)}
          </div>
          <div className="text-[10px] text-amber-600">预估花费</div>
        </div>
        <div className="p-3 rounded-xl bg-blue-50 text-center">
          <div className="text-lg font-bold text-blue-700">
            {route.totalDistance ? `${route.totalDistance}km` : "-"}
          </div>
          <div className="text-[10px] text-blue-600">总距离</div>
        </div>
        <div className="p-3 rounded-xl bg-green-50 text-center">
          <div className="text-lg font-bold text-green-700">
            {formatDuration(totalTime)}
          </div>
          <div className="text-[10px] text-green-600">总时长</div>
        </div>
      </div>

      {/* 贴士 */}
      {route.tips && (
        <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
          <p className="text-sm text-purple-800">
            <span className="font-semibold">💡 贴士：</span>
            {route.tips}
          </p>
        </div>
      )}

      {/* 警告 */}
      {route.warnings && route.warnings.length > 0 && (
        <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-200 space-y-1">
          {route.warnings.map((w, i) => (
            <p key={i} className="text-xs text-yellow-800">
              ⚠️ {w}
            </p>
          ))}
        </div>
      )}

      {/* 站点时间线 */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-4">
          📍 路线详情 · {route.stops.length}站
        </h3>
        {route.stops.map((stop, i) => (
          <StopCard
            key={i}
            stop={stop}
            index={i}
            isLast={i === route.stops.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
