"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

interface ConfettiProps {
  fire: boolean;
  onComplete?: () => void;
}

export function Confetti({ fire, onComplete }: ConfettiProps) {
  useEffect(() => {
    if (!fire) return;

    const duration = 1500;
    const end = Date.now() + duration;

    const frame = () => {
      // 左侧撒花
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ["#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#10b981"],
      });
      // 右侧撒花
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ["#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#10b981"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      } else {
        // 最后一波大的
        confetti({
          particleCount: 100,
          spread: 100,
          origin: { x: 0.5, y: 0.5 },
          colors: ["#fbbf24", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"],
        });
        setTimeout(() => onComplete?.(), 300);
      }
    };

    frame();
  }, [fire, onComplete]);

  return null;
}
