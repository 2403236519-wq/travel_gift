"use client";

import { motion } from "framer-motion";
import type { RoutePlan } from "@/types";
import { formatCurrency, formatDuration } from "@/lib/utils";

interface RouteCardRevealProps {
  route: RoutePlan;
  visible: boolean;
}

export function RouteCardReveal({ route, visible }: RouteCardRevealProps) {
  if (!visible) return null;

  return (
    <motion.div
      className="space-y-4"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* 标题 */}
      <motion.div variants={itemVariants} className="text-center space-y-2">
        <motion.h2
          className="text-2xl font-bold"
          initial={{ filter: "blur(10px)", opacity: 0 }}
          animate={{ filter: "blur(0px)", opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {route.title}
        </motion.h2>
        {route.tips && (
          <motion.p
            className="text-sm text-muted-foreground"
            variants={itemVariants}
          >
            💡 {route.tips}
          </motion.p>
        )}
      </motion.div>

      {/* 概览条 */}
      <motion.div
        variants={itemVariants}
        className="flex justify-center gap-4 text-sm"
      >
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-medium">
          💰 {formatCurrency(route.totalBudget)}
        </span>
        {route.totalDistance && (
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-medium">
            📍 {route.totalDistance}km
          </span>
        )}
        <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 font-medium">
          📌 {route.stops.length}站
        </span>
      </motion.div>

      {/* 站点列表（逐个弹入） */}
      <div className="space-y-3">
        {route.stops.map((stop, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            className="flex gap-4 p-4 rounded-2xl border bg-card shadow-sm hover:shadow-md transition-shadow"
          >
            {/* 序号 */}
            <div className="flex flex-col items-center shrink-0">
              <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                {i + 1}
              </div>
              {i < route.stops.length - 1 && (
                <div className="w-0.5 flex-1 bg-border my-1 rounded-full min-h-[16px]" />
              )}
            </div>
            {/* 信息 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold truncate">{stop.name}</h4>
                {stop.warning && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-700 shrink-0">
                    ⚠️
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {stop.reason}
              </p>
              <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                <span>💰 ¥{stop.estimatedCost}</span>
                <span>⏱ {formatDuration(stop.durationMinutes)}</span>
                {stop.distanceKm && (
                  <span>🚗 {stop.distanceKm.toFixed(1)}km</span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.3,
    },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      damping: 20,
      stiffness: 200,
    },
  },
} as const;
