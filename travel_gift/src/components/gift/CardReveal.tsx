"use client";

import { motion } from "framer-motion";
import type { RoutePlan, WizardInputs } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface CardRevealProps {
  phase: "idle" | "drawing" | "flipping" | "done";
  route: RoutePlan | null;
  inputs: WizardInputs;
  onFlipComplete?: () => void;
}

export function CardReveal({ phase, route, inputs, onFlipComplete }: CardRevealProps) {
  if (phase === "idle") return null;
  const isFlipped = phase === "flipping" || phase === "done";

  return (
    <div className="flex items-center justify-center py-6 perspective-[800px]">
      <motion.div
        className="relative w-64 h-80 cursor-default preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.9, ease: [0.45, 0.05, 0.15, 0.95] }}
        onAnimationComplete={() => { if (phase === "flipping") onFlipComplete?.(); }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* 正面（初始显示）—— 卡片背面装饰 */}
        <div
          className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center gap-4 backface-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(126,200,227,0.3), rgba(142,212,176,0.2), rgba(168,216,234,0.3))",
            backdropFilter: "blur(24px)",
            border: "2px solid rgba(255,255,255,0.7)",
            boxShadow: "0 20px 60px rgba(126,200,227,0.3), 0 0 80px rgba(142,212,176,0.2)",
            backfaceVisibility: "hidden",
          }}
        >
          {/* 装饰条纹 */}
          <div className="absolute inset-4 rounded-2xl border border-dashed border-white/30" />
          <div className="absolute inset-6 rounded-xl border border-dashed border-white/20" />
          {/* 中心图案 */}
          <motion.div
            className="relative z-10 w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.8), rgba(200,240,255,0.6))", boxShadow: "0 4px 20px rgba(126,200,227,0.4)" }}
            animate={phase === "drawing" ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-3xl">✦</span>
          </motion.div>
          <p className="text-xs font-bold tracking-[0.3em] text-muted-foreground relative z-10">TRAVEL GIFT</p>
          <p className="text-[10px] text-muted-foreground/60 relative z-10">旅行盲盒</p>
          {phase === "drawing" && (
            <motion.div className="absolute bottom-8 flex gap-1" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60" style={{ animationDelay: "0.2s" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60" style={{ animationDelay: "0.4s" }} />
            </motion.div>
          )}
        </div>

        {/* 背面（翻转后）—— 路线概览 */}
        <div
          className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center gap-3 p-6 backface-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.75), rgba(230,245,250,0.6))",
            backdropFilter: "blur(24px)",
            border: "2px solid rgba(255,255,255,0.8)",
            boxShadow: "0 20px 60px rgba(126,200,227,0.35), 0 0 80px rgba(142,212,176,0.2)",
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          {route ? (
            <>
              <span className="text-4xl">🗺️</span>
              <h3 className="font-extrabold text-base text-center leading-tight gradient-text">{route.title}</h3>
              <div className="flex flex-wrap justify-center gap-1.5">
                <span className="text-[10px] px-2 py-1 rounded-full font-medium" style={{ background:"rgba(126,200,227,0.2)", color:"#2C5F7A" }}>📍 {inputs.location}</span>
                <span className="text-[10px] px-2 py-1 rounded-full font-medium" style={{ background:"rgba(142,212,176,0.2)", color:"#2C5F4A" }}>📅 {inputs.daysCount}天</span>
                <span className="text-[10px] px-2 py-1 rounded-full font-medium" style={{ background:"rgba(168,216,234,0.2)", color:"#2C5F7A" }}>💰 {formatCurrency(route.totalBudget)}</span>
                <span className="text-[10px] px-2 py-1 rounded-full font-medium" style={{ background:"rgba(181,230,204,0.2)", color:"#2C5F4A" }}>📌 {route.stops.length}站</span>
              </div>
              <div className="text-[10px] text-muted-foreground mt-1 text-center leading-relaxed">
                {inputs.preferences.slice(0, 4).join(" · ")}
              </div>
              <p className="text-[10px] text-muted-foreground/50 mt-2">✨ 专属定制路线</p>
            </>
          ) : (
            <div className="text-center text-muted-foreground">
              <span className="text-3xl block mb-2">⏳</span>
              <p className="text-xs">正在生成...</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
