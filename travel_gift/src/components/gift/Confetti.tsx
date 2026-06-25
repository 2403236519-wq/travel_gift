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

    const colors = ["#7EC8E3", "#8ED4B0", "#A8D8EA", "#B5E6CC", "#FFFFFF", "#C5E8F4"];
    const duration = 2000;
    const end = Date.now() + duration;

    // 第一波：从中心爆发
    confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.5 }, colors, startVelocity: 45, ticks: 100 });

    const frame = () => {
      const t = Date.now();
      if (t > end) { setTimeout(() => onComplete?.(), 200); return; }

      // 持续从两侧撒花
      confetti({ particleCount: 2, angle: 50, spread: 40, origin: { x: 0.15, y: 0.6 }, colors });
      confetti({ particleCount: 2, angle: 130, spread: 40, origin: { x: 0.85, y: 0.6 }, colors });
      // 偶尔顶部
      if (Math.random() > 0.7) {
        confetti({ particleCount: 1, angle: 90, spread: 30, origin: { x: 0.5, y: 0.2 }, colors, startVelocity: 30 });
      }
      requestAnimationFrame(frame);
    };

    frame();
  }, [fire, onComplete]);

  return null;
}
