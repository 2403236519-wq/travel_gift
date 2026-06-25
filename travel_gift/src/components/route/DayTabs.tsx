"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapView } from "@/components/route/MapView";
import { formatCurrency, formatDuration } from "@/lib/utils";
import type { RouteDay, RouteStop } from "@/types";

interface DayTabsProps {
  days: RouteDay[];
}

function POI_ICON(type: string): string {
  const map: Record<string, string> = { attraction:"🏛️", restaurant:"🍽️", cafe:"☕", shopping:"🛍️", nature:"🌿", entertainment:"🎭", hotel:"🏨", other:"📍" };
  return map[type] || "📍";
}

export function DayTabs({ days }: DayTabsProps) {
  const [activeDay, setActiveDay] = useState(0);
  const day = days[activeDay];
  if (!day) return null;

  return (
    <div className="space-y-3">
      {/* Day 切换标签 */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {days.map((d, i) => (
          <button
            key={i}
            onClick={() => setActiveDay(i)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              i === activeDay
                ? "text-white shadow-lg"
                : "glass text-muted-foreground hover:text-foreground"
            }`}
            style={i === activeDay
              ? { background: "linear-gradient(135deg, #7EC8E3, #8ED4B0)", boxShadow: "0 4px 16px rgba(126,200,227,0.35)" }
              : {}}
          >
            {d.dayLabel}
          </button>
        ))}
      </div>

      {/* 该天的地图 */}
      <div className="glass rounded-2xl overflow-hidden h-[220px]">
        <MapView stops={day.stops} />
      </div>

      {/* 该天的时间线 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDay}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className="space-y-2"
        >
          {day.stops.map((stop: RouteStop, si: number) => (
            <div key={si} className="glass rounded-xl p-3.5 flex gap-3">
              <div className="flex flex-col items-center shrink-0 gap-0.5">
                <span className="text-[10px] text-muted-foreground font-mono w-10 text-center">{stop.startTime || "—"}</span>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ background: "linear-gradient(135deg, #7EC8E3, #8ED4B0)" }}>
                  {si + 1}
                </div>
                <span className="text-[10px] text-muted-foreground font-mono w-10 text-center">{stop.endTime || "—"}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">{POI_ICON(stop.poiType)}</span>
                  <h4 className="font-semibold text-sm">{stop.name}</h4>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{stop.reason}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-[10px] text-muted-foreground">
                  <span>💰 ¥{stop.estimatedCost}</span>
                  <span>⏱ {formatDuration(stop.durationMinutes)}</span>
                  {stop.transport && <span style={{ color: "#6B8A9E" }}>🚶 {stop.transport}</span>}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
