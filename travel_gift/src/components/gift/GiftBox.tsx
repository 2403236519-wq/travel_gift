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
    <div className="relative flex flex-col items-center select-none">
      <motion.p
        className="text-sm text-muted-foreground mb-8 font-medium"
        animate={isOpening ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
      >
        {isOpening ? "正在拆开..." : "点击礼盒，拆开你的旅行盲盒"}
      </motion.p>

      <motion.div
        className="relative cursor-pointer"
        onClick={() => { if (!isOpening) onOpen(); }}
        animate={isOpening
          ? { scale: 0, opacity: 0 }
          : { rotateZ: [0, -5, 5, -9, 9, -4, 4, 0] }
        }
        transition={isOpening
          ? { duration: 0.5, ease: "easeIn" }
          : { duration: 2, repeat: Infinity, ease: "easeInOut" }
        }
        whileHover={!isOpening ? { scale: 1.05 } : {}}
      >
        {/* 外部光晕 */}
        <motion.div
          className="absolute -inset-8 rounded-full pointer-events-none"
          animate={{
            boxShadow: [
              "0 0 40px rgba(126,200,227,0.3), 0 0 80px rgba(142,212,176,0.15)",
              "0 0 60px rgba(126,200,227,0.5), 0 0 100px rgba(142,212,176,0.3)",
              "0 0 40px rgba(126,200,227,0.3), 0 0 80px rgba(142,212,176,0.15)",
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* 盒盖（独立飞出） */}
        <motion.div
          className="relative z-10 mx-auto"
          animate={isOpening
            ? { y: -120, rotateX: 80, rotateZ: 15, opacity: 0 }
            : { y: 0, rotateX: 0, rotateZ: 0, opacity: 1 }
          }
          transition={{ duration: 0.7, ease: [0.68, -0.55, 0.27, 1.55] }}
        >
          {/* 盖子顶面 */}
          <div className="w-[130px] h-[18px] rounded-t-xl"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.7), rgba(200,235,245,0.5))",
              backdropFilter: "blur(10px)",
              border: "1.5px solid rgba(255,255,255,0.8)",
              borderBottom: "none",
              boxShadow: "0 -2px 12px rgba(126,200,227,0.2)",
            }}
          />
          {/* 盖子下沿 */}
          <div className="w-[134px] h-[14px] -mt-[1px] mx-auto rounded-b-md"
            style={{
              background: "linear-gradient(180deg, rgba(126,200,227,0.5), rgba(142,212,176,0.3))",
              border: "1.5px solid rgba(255,255,255,0.7)",
              borderTop: "none",
            }}
          />
          {/* 盖子上的蝴蝶结（加大） */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex gap-[1px]">
            <div className="w-8 h-5 rounded-full" style={{ background: "linear-gradient(135deg, #7EC8E3, #5BA4C4)", transform: "rotate(-25deg)", boxShadow: "0 2px 8px rgba(126,200,227,0.3)" }} />
            <div className="w-8 h-5 rounded-full" style={{ background: "linear-gradient(135deg, #5BA4C4, #7EC8E3)", transform: "rotate(25deg)", boxShadow: "0 2px 8px rgba(126,200,227,0.3)" }} />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full" style={{ background: "linear-gradient(135deg, #fff, #E0F0F8)", boxShadow: "0 1px 4px rgba(126,200,227,0.5)" }} />
          </div>
        </motion.div>

        {/* 盒体 */}
        <div className="relative w-[130px] h-[130px] rounded-2xl flex items-center justify-center overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(210,235,245,0.45))",
            backdropFilter: "blur(16px)",
            border: "1.5px solid rgba(255,255,255,0.75)",
            boxShadow: "0 12px 40px rgba(126,200,227,0.2), inset 0 1px 0 rgba(255,255,255,0.5)",
          }}
        >
          {/* 十字丝带 */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-7 h-full opacity-40" style={{ background: "linear-gradient(180deg, #7EC8E3, #8ED4B0)" }} />
            <div className="h-7 w-full absolute opacity-40" style={{ background: "linear-gradient(90deg, #7EC8E3, #8ED4B0)" }} />
          </div>
          {/* 中心装饰 */}
          <div className="relative z-10 flex flex-col items-center gap-1">
            <span className="text-3xl drop-shadow-lg">✦</span>
            <span className="text-[9px] font-bold tracking-[0.25em] text-muted-foreground/50">TRAVEL GIFT</span>
          </div>
          {/* 内发光 */}
          <div className="absolute inset-2 rounded-xl" style={{ background: "radial-gradient(circle at center, rgba(126,200,227,0.15) 0%, transparent 70%)" }} />
        </div>

        {/* 底部阴影 */}
        <div className="mx-auto mt-1 w-[100px] h-2 rounded-full"
          style={{ background: "rgba(126,200,227,0.2)", filter: "blur(4px)" }}
        />
      </motion.div>
    </div>
  );
}
