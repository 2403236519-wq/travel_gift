"use client";

import { motion } from "framer-motion";

interface GiftBoxProps {
  phase: "shaking" | "opening" | "hidden";
  onOpen: () => void;
}

export function GiftBox({ phase, onOpen }: GiftBoxProps) {
  if (phase === "hidden") return null;

  const isOpening = phase === "opening";

  return (
    <div className="relative flex flex-col items-center">
      {/* 提示文字 */}
      <motion.p
        className="text-sm text-muted-foreground mb-6"
        animate={isOpening ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
      >
        {isOpening ? "正在拆开..." : "点击礼盒拆开盲盒！"}
      </motion.p>

      {/* 礼盒容器 */}
      <motion.div
        className="relative cursor-pointer"
        onClick={() => {
          if (!isOpening) onOpen();
        }}
        // 摇晃动画
        animate={
          isOpening
            ? { scale: 0, opacity: 0, rotateZ: 0 }
            : {
                rotateZ: [0, -6, 6, -10, 10, -4, 4, 0],
              }
        }
        transition={
          isOpening
            ? { duration: 0.5, ease: "easeIn" }
            : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
        }
      >
        {/* 盒盖 */}
        <motion.div
          className="relative z-10 mx-auto w-[140px] h-[40px] bg-gradient-to-b from-amber-300 to-amber-400 rounded-t-xl border-2 border-amber-600"
          animate={
            isOpening
              ? {
                  y: -80,
                  rotateX: 60,
                  opacity: 0,
                }
              : { y: 0, rotateX: 0, opacity: 1 }
          }
          transition={
            isOpening
              ? { duration: 0.5, ease: "easeOut" }
              : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {/* 盒盖上的丝带 */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-full bg-red-500 rounded-t" />
        </motion.div>

        {/* 盒体 */}
        <div className="relative w-[140px] h-[120px] bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl border-2 border-amber-700 shadow-2xl overflow-hidden">
          {/* 装饰：十字丝带 */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-full bg-red-500 opacity-90" />
          <div className="absolute top-1/2 left-0 -translate-y-1/2 h-7 w-full bg-red-500 opacity-90" />
          {/* 丝带中心结 */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-red-600 shadow-md z-10" />
        </div>

        {/* 金光脉冲 */}
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          animate={
            isOpening
              ? { opacity: 0 }
              : {
                  boxShadow: [
                    "0 0 30px 5px rgba(255,215,0,0.3)",
                    "0 0 60px 15px rgba(255,215,0,0.6)",
                    "0 0 30px 5px rgba(255,215,0,0.3)",
                  ],
                }
          }
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      </motion.div>
    </div>
  );
}
