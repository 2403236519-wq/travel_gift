"use client";

import { useWizardStore } from "@/stores/wizard-store";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

const POPULAR_CITIES = [
  "北京", "上海", "广州", "深圳", "杭州", "成都", "重庆", "西安",
  "南京", "武汉", "长沙", "厦门", "青岛", "大理", "苏州", "桂林",
];

const PEOPLE_OPTIONS = [1, 2, 3, 4, 5, 6];

export function Step1Basic() {
  const { inputs, setLocation, setDateRange, setPeople, setBudget, nextStep } =
    useWizardStore();

  const canNext = inputs.location.trim().length > 0;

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

      {/* 2. 想去多久 —— 日历日期选择 */}
      <div>
        <label className="block text-sm font-medium mb-3 text-muted-foreground">
          📅 你想去多久？
        </label>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={inputs.startDate}
            onChange={(e) => setDateRange(e.target.value, inputs.endDate)}
            className="flex-1 px-3 py-3 rounded-2xl border-2 border-border bg-white text-sm focus:outline-none focus:border-amber-400 transition-colors"
          />
          <span className="text-muted-foreground text-sm">→</span>
          <input
            type="date"
            value={inputs.endDate}
            min={inputs.startDate}
            onChange={(e) => setDateRange(inputs.startDate, e.target.value)}
            className="flex-1 px-3 py-3 rounded-2xl border-2 border-border bg-white text-sm focus:outline-none focus:border-amber-400 transition-colors"
          />
        </div>
        <p className="text-center text-sm font-medium text-amber-700 mt-2">
          共 {inputs.daysCount} 天
        </p>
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

      {/* 4. 预算是多少 —— 滑块 */}
      <div>
        <label className="block text-sm font-medium mb-3 text-muted-foreground">
          💰 预算是多少？
        </label>
        <div className="bg-white rounded-2xl border-2 border-border p-4">
          <div className="text-center mb-3">
            <span className="text-2xl font-bold text-amber-600">
              {formatCurrency(inputs.budget)}
            </span>
          </div>
          <input
            type="range"
            min="100"
            max="5000"
            step="100"
            value={inputs.budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer accent-amber-500"
            style={{
              background: `linear-gradient(to right, #fbbf24 0%, #fbbf24 ${(inputs.budget / 5000) * 100}%, #e5e7eb ${(inputs.budget / 5000) * 100}%, #e5e7eb 100%)`,
            }}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1.5">
            <span>¥100</span>
            <span>¥5000</span>
          </div>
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
