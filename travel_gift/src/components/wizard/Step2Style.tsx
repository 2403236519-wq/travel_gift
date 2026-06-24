"use client";

import { useWizardStore } from "@/stores/wizard-store";
import { Button } from "@/components/ui/button";
import type { Style } from "@/types";

const STYLES: { key: Style; emoji: string; label: string; desc: string }[] = [
  { key: "文艺", emoji: "🎭", label: "文艺", desc: "美术馆、书店、老街区" },
  { key: "探险", emoji: "⛰️", label: "探险", desc: "徒步、登山、户外" },
  { key: "悠闲", emoji: "☕", label: "悠闲", desc: "咖啡馆、公园、慢生活" },
  { key: "潮玩", emoji: "🎉", label: "潮玩", desc: "网红打卡、集市、潮流" },
];

export function Step2Style() {
  const { inputs, setStyle, prevStep, nextStep } = useWizardStore();

  const handleSelect = (style: Style) => {
    setStyle(style);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-center mb-1">
          选择你的旅行风格
        </h2>
        <p className="text-sm text-muted-foreground text-center">
          这将决定路线的整体调性
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {STYLES.map((s) => (
          <button
            key={s.key}
            onClick={() => handleSelect(s.key)}
            className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all active:scale-95 ${
              inputs.style === s.key
                ? "border-primary bg-primary/10 shadow-lg shadow-primary/20"
                : "border-border hover:border-primary/40 hover:shadow-md"
            }`}
          >
            <span className="text-4xl">{s.emoji}</span>
            <span className="font-semibold">{s.label}</span>
            <span className="text-xs text-muted-foreground">{s.desc}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <Button
          onClick={prevStep}
          variant="outline"
          className="flex-1 h-12 rounded-xl"
        >
          ← 返回
        </Button>
        <Button
          onClick={nextStep}
          disabled={!inputs.style}
          className="flex-1 h-12 text-base rounded-xl"
          size="lg"
        >
          拆盲盒！🎁
        </Button>
      </div>
    </div>
  );
}
