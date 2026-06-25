"use client";

import { motion } from "framer-motion";

interface CardRevealProps {
  visible: boolean;
  onComplete?: () => void;
}

export function CardReveal({ visible, onComplete }: CardRevealProps) {
  if (!visible) return null;

  return (
    <div className="flex items-center justify-center py-8">
      <motion.div
        className="relative w-64 h-80 rounded-3xl flex flex-col items-center justify-center gap-4"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.7), rgba(220,240,248,0.5))",
          backdropFilter: "blur(24px)",
          border: "2px solid rgba(255,255,255,0.8)",
          boxShadow: "0 20px 60px rgba(126,200,227,0.3), 0 0 80px rgba(142,212,176,0.15)",
        }}
        initial={{ rotateY: 90, scale: 0.8, opacity: 0 }}
        animate={{ rotateY: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
        onAnimationComplete={() => setTimeout(() => onComplete?.(), 600)}
      >
        {/* 光晕 */}
        <motion.div
          className="absolute inset-0 rounded-3xl"
          animate={{ boxShadow: [
            "0 0 40px rgba(126,200,227,0.2)",
            "0 0 60px rgba(142,212,176,0.4)",
            "0 0 40px rgba(126,200,227,0.2)"
          ]}}
          transition={{ duration: 2, repeat: Infinity }}
        />
        {/* 顶部装饰线 */}
        <div className="absolute top-4 left-6 right-6 h-[2px] rounded"
          style={{ background: "linear-gradient(90deg, transparent, #7EC8E3, #8ED4B0, transparent)" }} />
        {/* 图标 */}
        <motion.span
          className="text-6xl relative z-10 drop-shadow-lg"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ✦
        </motion.span>
        <p className="text-sm font-bold text-muted-foreground relative z-10 tracking-widest">
          旅行盲盒
        </p>
        <p className="text-xs text-muted-foreground relative z-10">
          专属路线已生成
        </p>
        {/* 底部装饰线 */}
        <div className="absolute bottom-4 left-6 right-6 h-[2px] rounded"
          style={{ background: "linear-gradient(90deg, transparent, #8ED4B0, #7EC8E3, transparent)" }} />
      </motion.div>
    </div>
  );
}
