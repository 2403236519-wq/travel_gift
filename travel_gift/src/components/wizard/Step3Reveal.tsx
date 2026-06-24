"use client";

import { useWizardStore } from "@/stores/wizard-store";
import { Button } from "@/components/ui/button";

export function Step3Reveal() {
  const { inputs, route, reset } = useWizardStore();

  if (!route) {
    // 还没有路线 = 显示盲盒
    return (
      <div className="text-center space-y-4">
        <p className="text-muted-foreground">
          为你定制的盲盒已准备就绪
        </p>
        <div className="text-sm text-muted-foreground space-y-1">
          <p>📍 {inputs.location} | 💰 ¥{inputs.budget}</p>
          <p>👥 {inputs.people}人 | 🎯 {inputs.style}</p>
        </div>
        {/* TODO: GiftBox 组件 */}
        <div className="py-12 text-8xl animate-bounce">🎁</div>
        <p className="text-sm text-muted-foreground">点击礼盒拆开盲盒</p>
        <Button
          variant="outline"
          onClick={reset}
          className="rounded-xl"
        >
          ← 返回修改
        </Button>
      </div>
    );
  }

  // 已生成路线
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-center">{route.title}</h2>
      <p className="text-sm text-muted-foreground text-center">{route.tips}</p>
      {/* TODO: RouteCard + MapView */}
      <div className="space-y-3">
        {route.stops.map((stop, i) => (
          <div
            key={i}
            className="flex gap-3 p-4 rounded-xl border bg-card"
          >
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
              {i + 1}
            </div>
            <div>
              <h4 className="font-semibold">{stop.name}</h4>
              <p className="text-sm text-muted-foreground">{stop.reason}</p>
              <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                <span>💰 ¥{stop.estimatedCost}</span>
                <span>⏱ {stop.durationMinutes}分钟</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Button onClick={reset} variant="outline" className="flex-1 rounded-xl">
          再来一盒
        </Button>
      </div>
    </div>
  );
}
