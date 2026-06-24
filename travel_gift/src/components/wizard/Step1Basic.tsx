"use client";

import { useWizardStore } from "@/stores/wizard-store";
import { Button } from "@/components/ui/button";

const INTERESTS = [
  { key: "美食" as const, emoji: "🍜", label: "美食" },
  { key: "人文" as const, emoji: "🏛️", label: "人文" },
  { key: "自然" as const, emoji: "🌿", label: "自然" },
  { key: "购物" as const, emoji: "🛍️", label: "购物" },
  { key: "运动" as const, emoji: "⚽", label: "运动" },
  { key: "拍照" as const, emoji: "📷", label: "拍照" },
];

const BUDGET_OPTIONS = [
  { value: 200, label: "¥200" },
  { value: 500, label: "¥500" },
  { value: 1000, label: "¥1000" },
  { value: 2000, label: "¥2000" },
];

const PEOPLE_OPTIONS = [1, 2, 3, 4, 5, 6];

export function Step1Basic() {
  const {
    inputs,
    setInterests,
    setBudget,
    setLocation,
    setPeople,
    nextStep,
  } = useWizardStore();

  const toggleInterest = (key: (typeof INTERESTS)[number]["key"]) => {
    const current = inputs.interests;
    if (current.includes(key)) {
      setInterests(current.filter((i) => i !== key));
    } else {
      setInterests([...current, key]);
    }
  };

  const canNext =
    inputs.interests.length > 0 && inputs.location.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* 兴趣 */}
      <div>
        <label className="block text-sm font-medium mb-3">
          你的兴趣偏好 <span className="text-destructive">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {INTERESTS.map((item) => (
            <button
              key={item.key}
              onClick={() => toggleInterest(item.key)}
              className={`flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl border-2 text-sm font-medium transition-all active:scale-95 ${
                inputs.interests.includes(item.key)
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <span className="text-lg">{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 预算 */}
      <div>
        <label className="block text-sm font-medium mb-3">预算范围</label>
        <div className="grid grid-cols-4 gap-2">
          {BUDGET_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setBudget(opt.value)}
              className={`py-3 px-2 rounded-xl border-2 text-sm font-medium transition-all active:scale-95 ${
                inputs.budget === opt.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 出发地点 */}
      <div>
        <label className="block text-sm font-medium mb-2">
          出发地点 <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          placeholder="输入城市名，如：杭州"
          value={inputs.location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background text-sm focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* 人数 */}
      <div>
        <label className="block text-sm font-medium mb-3">出行人数</label>
        <div className="flex gap-2">
          {PEOPLE_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setPeople(n)}
              className={`w-12 h-12 rounded-xl border-2 text-sm font-medium transition-all active:scale-95 ${
                inputs.people === n
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              {n}人
            </button>
          ))}
        </div>
      </div>

      {/* 下一步按钮 */}
      <Button
        onClick={nextStep}
        disabled={!canNext}
        className="w-full h-12 text-base rounded-xl"
        size="lg"
      >
        下一步：选择风格 →
      </Button>
    </div>
  );
}
