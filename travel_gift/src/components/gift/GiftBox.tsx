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
      <motion.p
        className="text-sm text-muted-foreground mb-8"
        animate={isOpening ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
      >
        {isOpening ? "正在拆开..." : "轻触礼盒，揭开惊喜"}
      </motion.p>

      <motion.div
        className="relative cursor-pointer"
        onClick={() => { if (!isOpening) onOpen(); }}
        animate={isOpening
          ? { scale: 0, opacity: 0, rotateZ: 0 }
          : { rotateZ: [0, -4, 4, -8, 8, -3, 3, 0] }
        }
        transition={isOpening
          ? { duration: 0.5, ease: "easeIn" }
          : { duration: 2, repeat: Infinity, ease: "easeInOut" }
        }
      >
        {/* 光晕环 */}
        <motion.div
          className="absolute -inset-6 rounded-3xl pointer-events-none"
          animate={isOpening
            ? { opacity: 0, scale: 1.5 }
            : {
                boxShadow: [
                  "0 0 40px rgba(126,200,227,0.3), 0 0 80px rgba(142,212,176,0.15)",
                  "0 0 60px rgba(126,200,227,0.5), 0 0 100px rgba(142,212,176,0.3)",
                  "0 0 40px rgba(126,200,227,0.3), 0 0 80px rgba(142,212,176,0.15)",
                ],
              }
          }
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* 盒盖 */}
        <motion.div
          className="relative z-10 mx-auto w-[120px] h-[36px] rounded-t-2xl"
          style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(200,230,240,0.5) 100%)",
            backdropFilter: "blur(10px)",
            border: "1.5px solid rgba(255,255,255,0.8)",
            borderBottom: "none",
            boxShadow: "0 -4px 16px rgba(126,200,227,0.2)",
          }}
          animate={isOpening
            ? { y: -100, rotateX: 70, opacity: 0 }
            : { y: 0, rotateX: 0, opacity: 1 }
          }
          transition={isOpening
            ? { duration: 0.6, ease: "easeOut" }
            : { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {/* 盒盖丝带 */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-full rounded-t"
            style={{ background: "linear-gradient(180deg, #7EC8E3, #8ED4B0)" }} />
        </motion.div>

        {/* 盒体 */}
        <div
          className="relative w-[120px] h-[110px] rounded-2xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(220,240,248,0.4) 100%)",
            backdropFilter: "blur(16px)",
            border: "1.5px solid rgba(255,255,255,0.7)",
            boxShadow: "0 8px 32px rgba(126,200,227,0.2), inset 0 1px 0 rgba(255,255,255,0.6)",
          }}
        >
          {/* 十字丝带 */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-6 h-full" style={{ background: "linear-gradient(180deg, rgba(126,200,227,0.5), rgba(142,212,176,0.5))" }} />
            <div className="h-6 w-full absolute" style={{ background: "linear-gradient(90deg, rgba(126,200,227,0.5), rgba(142,212,176,0.5))" }} />
          </div>
          {/* 中心宝石 */}
          <div
            className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-sm"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(200,240,255,0.7))",
              border: "1.5px solid rgba(255,255,255,0.9)",
              boxShadow: "0 2px 12px rgba(126,200,227,0.4)",
            }}
          >
            ✦
          </div>
        </div>
      </motion.div>
    </div>
  );
}
