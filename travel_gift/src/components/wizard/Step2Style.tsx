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
        <h2 className="text-lg font-semibold text-center mb-1">
          你的旅行偏好
        </h2>
        <p className="text-sm text-muted-foreground text-center">
          选择你感兴趣的类型，可多选
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {PREFERENCES.map((p) => {
          const selected = inputs.preferences.includes(p.key);
          return (
            <button
              key={p.key}
              onClick={() => toggle(p.key)}
              className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                selected
                  ? "border-amber-400 bg-amber-50 shadow-sm"
                  : "border-border hover:border-amber-200 bg-white"
              }`}
            >
              <span className="text-2xl">{p.emoji}</span>
              <span
                className={`text-sm font-medium ${selected ? "text-amber-800" : ""}`}
              >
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
          className="flex-1 h-12 rounded-2xl"
        >
          ← 返回
        </Button>
        <Button
          onClick={nextStep}
          disabled={!canNext}
          className="flex-1 h-12 text-base rounded-2xl"
          size="lg"
        >
          拆盲盒！🎁
        </Button>
      </div>
    </div>
  );
}
