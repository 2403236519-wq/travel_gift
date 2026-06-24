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

  const hasDays = route.days && route.days.length > 0;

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
          <motion.p className="text-sm text-muted-foreground" variants={itemVariants}>
            💡 {route.tips}
          </motion.p>
        )}
      </motion.div>

      {/* 概览条 */}
      <motion.div variants={itemVariants} className="flex justify-center gap-4 text-sm flex-wrap">
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-medium">
          💰 {formatCurrency(route.totalBudget)}
        </span>
        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 font-medium">
          📅 {hasDays ? route.days.length : 1}天
        </span>
        <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 font-medium">
          📌 {route.stops.length}站
        </span>
      </motion.div>

      {/* 按天展示 */}
      {hasDays
        ? route.days.map((day, di) => (
            <motion.div key={di} variants={itemVariants} className="space-y-2">
              <h3 className="text-sm font-bold text-muted-foreground">
                📅 {day.dayLabel} · {day.stops.length}站
              </h3>
              {day.stops.map((stop, si) => (
                <motion.div
                  key={`${di}-${si}`}
                  variants={itemVariants}
                  className="flex gap-3 p-3.5 rounded-2xl border bg-card shadow-sm"
                >
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                    {si + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">{stop.name}</h4>
                    <p className="text-xs text-muted-foreground">{stop.reason}</p>
                    <div className="flex gap-2 mt-1 text-[10px] text-muted-foreground">
                      <span>💰 ¥{stop.estimatedCost}</span>
                      <span>⏱ {formatDuration(stop.durationMinutes)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ))
        : route.stops.map((stop, i) => (
            <motion.div
              key={i}
              variants={itemVariants}
              className="flex gap-3 p-3.5 rounded-2xl border bg-card shadow-sm"
            >
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm">{stop.name}</h4>
                <p className="text-xs text-muted-foreground">{stop.reason}</p>
                <div className="flex gap-2 mt-1 text-[10px] text-muted-foreground">
                  <span>💰 ¥{stop.estimatedCost}</span>
                  <span>⏱ {formatDuration(stop.durationMinutes)}</span>
                </div>
              </div>
            </motion.div>
          ))}
    </motion.div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, damping: 20, stiffness: 200 } },
} as const;
