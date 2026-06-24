"use client";

import { useWizardStore } from "@/stores/wizard-store";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

const POPULAR_CITIES = [
  "北京", "上海", "广州", "深圳", "杭州", "成都", "重庆", "西安",
  "南京", "武汉", "长沙", "厦门", "青岛", "大理", "苏州", "桂林",
];

const PEOPLE_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function Step1Basic() {
  const { inputs, setLocation, setDateRange, setPeople, setBudget, nextStep } =
    useWizardStore();

  const canNext = inputs.location.trim().length > 0;

  const selClass = (active: boolean) =>
    active
      ? "border-primary bg-primary/10 text-primary font-semibold"
      : "border-border hover:border-primary/40 bg-white";

  return (
    <div className="space-y-6">
      {/* 1. 你想去哪里 */}
      <div className="p-5 rounded-2xl bg-white border border-border/50 shadow-sm space-y-3">
        <label className="block text-sm font-semibold text-foreground">
          🌍 你想去哪里？
        </label>
        <input
          type="text"
          placeholder="输入城市名，如：杭州"
          value={inputs.location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full px-4 py-3.5 rounded-2xl border-2 border-border bg-muted/50 text-base focus:outline-none focus:border-primary transition-all"
        />
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_CITIES.slice(0, 8).map((city) => (
            <button
              key={city}
              onClick={() => setLocation(city)}
              className={`text-xs px-3 py-1.5 rounded-xl transition-all ${selClass(inputs.location === city)}`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* 2. 想去多久 */}
      <div className="p-5 rounded-2xl bg-white border border-border/50 shadow-sm space-y-3">
        <label className="block text-sm font-semibold text-foreground">
          📅 你想去多久？
        </label>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={inputs.startDate}
            onChange={(e) => setDateRange(e.target.value, inputs.endDate)}
            className="flex-1 px-3 py-3 rounded-2xl border-2 border-border bg-muted/50 text-sm focus:outline-none focus:border-primary transition-all"
          />
          <span className="text-muted-foreground">→</span>
          <input
            type="date"
            value={inputs.endDate}
            min={inputs.startDate}
            onChange={(e) => setDateRange(inputs.startDate, e.target.value)}
            className="flex-1 px-3 py-3 rounded-2xl border-2 border-border bg-muted/50 text-sm focus:outline-none focus:border-primary transition-all"
          />
        </div>
        <p className="text-center text-sm font-bold text-primary">
          共 {inputs.daysCount} 天
        </p>
      </div>

      {/* 3. 几个人 */}
      <div className="p-5 rounded-2xl bg-white border border-border/50 shadow-sm space-y-3">
        <label className="block text-sm font-semibold text-foreground">
          👥 几个人一起？
        </label>
        <div className="flex gap-2">
          {PEOPLE_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setPeople(n)}
              className={`w-12 h-12 rounded-xl border-2 text-sm font-medium transition-all ${selClass(inputs.people === n)}`}
            >
              {n}
            </button>
          ))}
          <span className="self-center text-sm text-muted-foreground ml-1">人</span>
        </div>
      </div>

      {/* 4. 预算 */}
      <div className="p-5 rounded-2xl bg-white border border-border/50 shadow-sm space-y-3">
        <label className="block text-sm font-semibold text-foreground">
          💰 预算是多少？
        </label>
        <div className="text-center mb-3">
          <span className="text-3xl font-extrabold text-primary">
            {formatCurrency(inputs.budget)}
          </span>
        </div>
        <input
          type="range"
          min="100"
          max="10000"
          step="100"
          value={inputs.budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{
            accentColor: "#E8955C",
            background: `linear-gradient(to right, #E8955C 0%, #E8955C ${(inputs.budget / 10000) * 100}%, #EDE4DB ${(inputs.budget / 10000) * 100}%, #EDE4DB 100%)`,
          }}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>¥100</span>
          <span>¥10000</span>
        </div>
      </div>

      <Button
        onClick={nextStep}
        disabled={!canNext}
        className="w-full h-14 text-base rounded-2xl font-semibold"
        size="lg"
        style={{
          background: canNext
            ? "linear-gradient(135deg, #E8955C, #D4734A)"
            : undefined,
          boxShadow: canNext ? "0 6px 20px rgba(232, 149, 92, 0.3)" : undefined,
        }}
      >
        下一步：选择偏好 →
      </Button>
    </div>
  );
}
