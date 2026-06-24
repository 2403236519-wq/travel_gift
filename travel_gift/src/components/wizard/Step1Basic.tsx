"use client";

import { useWizardStore } from "@/stores/wizard-store";
import { Button } from "@/components/ui/button";
import type { Duration } from "@/types";

const POPULAR_CITIES = [
  "北京", "上海", "广州", "深圳", "杭州", "成都", "重庆", "西安",
  "南京", "武汉", "长沙", "厦门", "青岛", "大理", "苏州", "桂林",
];

const DURATIONS: { key: Duration; label: string; emoji: string }[] = [
  { key: "半天", label: "半天", emoji: "☀️" },
  { key: "1天", label: "1天", emoji: "🌤️" },
  { key: "2天1夜", label: "2天1夜", emoji: "🌙" },
  { key: "3天2夜", label: "3天2夜", emoji: "🏕️" },
];

const PEOPLE_OPTIONS = [1, 2, 3, 4, 5, 6];

const BUDGET_OPTIONS = [
  { value: 200, label: "¥200" },
  { value: 500, label: "¥500" },
  { value: 1000, label: "¥1000" },
  { value: 2000, label: "¥2000" },
];

export function Step1Basic() {
  const { inputs, setLocation, setDuration, setPeople, setBudget, nextStep } =
    useWizardStore();

  const canNext =
    inputs.location.trim().length > 0 &&
    inputs.duration !== null;

  return (
    <div className="space-y-6">
      {/* 1. 你想去哪里 */}
      <div>
        <label className="block text-sm font-medium mb-3 text-muted-foreground">
          🌍 你想去哪里？
        </label>
        <input
          type="text"
          placeholder="输入城市名，如：杭州"
          value={inputs.location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full px-4 py-3.5 rounded-2xl border-2 border-border bg-white text-base focus:outline-none focus:border-amber-400 transition-colors"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {POPULAR_CITIES.slice(0, 8).map((city) => (
            <button
              key={city}
              onClick={() => setLocation(city)}
              className={`text-xs px-2.5 py-1.5 rounded-xl transition-all ${
                inputs.location === city
                  ? "bg-amber-100 text-amber-800 font-medium"
                  : "bg-muted text-muted-foreground hover:bg-amber-50"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* 2. 你想去多久 */}
      <div>
        <label className="block text-sm font-medium mb-3 text-muted-foreground">
          ⏱️ 你想去多久？
        </label>
        <div className="grid grid-cols-4 gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d.key}
              onClick={() => setDuration(d.key)}
              className={`flex flex-col items-center gap-1 py-3 px-1 rounded-2xl border-2 transition-all active:scale-95 ${
                inputs.duration === d.key
                  ? "border-amber-400 bg-amber-50"
                  : "border-border hover:border-amber-200"
              }`}
            >
              <span className="text-xl">{d.emoji}</span>
              <span className="text-xs font-medium">{d.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. 几个人 */}
      <div>
        <label className="block text-sm font-medium mb-3 text-muted-foreground">
          👥 几个人一起？
        </label>
        <div className="flex gap-2">
          {PEOPLE_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setPeople(n)}
              className={`w-11 h-11 rounded-xl border-2 text-sm font-medium transition-all active:scale-95 ${
                inputs.people === n
                  ? "border-amber-400 bg-amber-50 text-amber-800"
                  : "border-border hover:border-amber-200"
              }`}
            >
              {n}
            </button>
          ))}
          <span className="self-center text-sm text-muted-foreground ml-1">
            人
          </span>
        </div>
      </div>

      {/* 4. 预算是多少 */}
      <div>
        <label className="block text-sm font-medium mb-3 text-muted-foreground">
          💰 预算是多少？
        </label>
        <div className="grid grid-cols-4 gap-2">
          {BUDGET_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setBudget(opt.value)}
              className={`py-2.5 rounded-2xl border-2 text-sm font-medium transition-all active:scale-95 ${
                inputs.budget === opt.value
                  ? "border-amber-400 bg-amber-50 text-amber-800"
                  : "border-border hover:border-amber-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Button
        onClick={nextStep}
        disabled={!canNext}
        className="w-full h-12 text-base rounded-2xl"
        size="lg"
      >
        下一步：选择偏好 →
      </Button>
    </div>
  );
}
