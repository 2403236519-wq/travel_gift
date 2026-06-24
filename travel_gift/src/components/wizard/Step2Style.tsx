"use client";

import { useWizardStore } from "@/stores/wizard-store";
import { Button } from "@/components/ui/button";
import type { Preference } from "@/types";

const PREFERENCES: { key: Preference; emoji: string; desc: string }[] = [
  { key: "经典必玩", emoji: "🏛️", desc: "地标景点、必打卡" },
  { key: "拍照出片", emoji: "📸", desc: "出大片、高颜值" },
  { key: "自然风光", emoji: "🌿", desc: "山水、公园、户外" },
  { key: "吃吃喝喝", emoji: "🍜", desc: "美食探店、小吃" },
  { key: "逛街购物", emoji: "🛍️", desc: "商圈、买手店" },
  { key: "文艺展览", emoji: "🎨", desc: "美术馆、博物馆" },
  { key: "小众探索", emoji: "🔍", desc: "冷门宝藏地" },
  { key: "citywalk", emoji: "🚶", desc: "城市漫步、街区" },
  { key: "历史古建", emoji: "⛩️", desc: "古迹、寺庙、老城" },
];

export function Step2Style() {
  const { inputs, setPreferences, prevStep, nextStep } = useWizardStore();

  const toggle = (key: Preference) => {
    const current = inputs.preferences;
    if (current.includes(key)) {
      setPreferences(current.filter((p: Preference) => p !== key));
    } else {
      setPreferences([...current, key]);
    }
  };

  const canNext = inputs.preferences.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-center">你的旅行偏好</h2>
        <p className="text-sm text-muted-foreground text-center mt-1">
          选择你感兴趣的类型，可多选
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {PREFERENCES.map((p) => {
          const selected = inputs.preferences.includes(p.key);
          return (
            <button
              key={p.key}
              onClick={() => toggle(p.key)}
              className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all ${
                selected
                  ? "border-primary bg-primary/10 shadow-md shadow-primary/10 scale-105"
                  : "border-border bg-white hover:border-primary/30 hover:shadow-sm"
              }`}
            >
              <span className="text-2xl">{p.emoji}</span>
              <span className={`text-sm font-semibold ${selected ? "text-primary" : ""}`}>
                {p.key}
              </span>
              <span className="text-[10px] text-muted-foreground leading-tight text-center">
                {p.desc}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Button
          onClick={prevStep}
          variant="outline"
          className="flex-1 h-14 rounded-2xl font-medium"
        >
          ← 返回
        </Button>
        <Button
          onClick={nextStep}
          disabled={!canNext}
          className="flex-1 h-14 text-base rounded-2xl font-semibold"
          style={{
            background: canNext
              ? "linear-gradient(135deg, #E8955C, #D4734A)"
              : undefined,
            boxShadow: canNext ? "0 6px 20px rgba(232, 149, 92, 0.3)" : undefined,
          }}
        >
          拆盲盒！🎁
        </Button>
      </div>
    </div>
  );
}
