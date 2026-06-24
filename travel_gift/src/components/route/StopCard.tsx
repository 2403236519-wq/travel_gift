"use client";

import type { RouteStop } from "@/types";
import { formatCurrency, formatDuration } from "@/lib/utils";

interface StopCardProps {
  stop: RouteStop;
  index: number;
  isLast: boolean;
}

const POI_ICONS: Record<string, string> = {
  attraction: "🏛️",
  restaurant: "🍽️",
  cafe: "☕",
  shopping: "🛍️",
  nature: "🌿",
  entertainment: "🎭",
  other: "📍",
};

export function StopCard({ stop, index, isLast }: StopCardProps) {
  return (
    <div className="flex gap-3">
      {/* 时间线 */}
      <div className="flex flex-col items-center shrink-0 pt-1">
        <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
          {index + 1}
        </div>
        {!isLast && (
          <div className="w-0.5 flex-1 bg-border rounded-full my-1 min-h-[20px]" />
        )}
      </div>

      {/* 内容 */}
      <div className="flex-1 pb-4 min-w-0">
        {/* 标题行 */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-lg">{POI_ICONS[stop.poiType] || "📍"}</span>
          <h4 className="font-semibold">{stop.name}</h4>
          {stop.poiType && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase">
              {stop.poiType}
            </span>
          )}
          {stop.warning && (
            <span
              className="text-xs px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-700"
              title={stop.warning}
            >
              ⚠️
            </span>
          )}
        </div>

        {/* 推荐理由 */}
        <p className="text-sm text-muted-foreground mt-1">{stop.reason}</p>

        {/* 元信息 */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
          <span>
            💰 {stop.estimatedCost > 0 ? formatCurrency(stop.estimatedCost) : "免费"}
          </span>
          <span>⏱ {formatDuration(stop.durationMinutes)}</span>
          {stop.driveMinutes !== undefined && stop.driveMinutes > 0 && (
            <span>
              🚗 距上站 {stop.driveMinutes}分钟
              {stop.distanceKm && ` (${stop.distanceKm.toFixed(1)}km)`}
            </span>
          )}
        </div>

        {/* 警告信息 */}
        {stop.warning && (
          <p className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg px-2 py-1 mt-2">
            ⚠️ {stop.warning}
          </p>
        )}
      </div>
    </div>
  );
}
