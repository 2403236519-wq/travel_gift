import { NextResponse } from "next/server";
import { z } from "zod";
import { generateRoute } from "@/lib/ai";
import { validateStops } from "@/lib/amap";
import type { RoutePlan, RouteStop } from "@/types";

// 输入校验
const RequestSchema = z.object({
  preferences: z.array(z.string()).min(1).max(9),
  budget: z.number().min(50).max(10000),
  location: z.string().min(1).max(20),
  daysCount: z.number().min(1).max(30),
  people: z.number().min(1).max(10),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const inputs = RequestSchema.parse(body);

    // Step 1: 调用 DeepSeek 生成路线
    const generated = await generateRoute({
      preferences: inputs.preferences,
      budget: inputs.budget,
      location: inputs.location,
      daysCount: inputs.daysCount,
      people: inputs.people,
    });

    // Step 2: 高德校验（Key 未配置时跳过）
    const amapConfigured =
      process.env.AMAP_WEB_API_KEY &&
      process.env.AMAP_WEB_API_KEY !== "your_amap_web_api_key_here";

    const stops: RouteStop[] = generated.stops.map((stop) => ({
      name: stop.name,
      poiType: stop.poiType,
      estimatedCost: stop.estimatedCost,
      durationMinutes: stop.durationMinutes,
      reason: stop.reason,
      ...(amapConfigured ? {} : { amapValidated: false }),
    }));

    let routeWarnings: string[] = [];

    if (amapConfigured) {
      const validated = await validateStops(generated.stops, inputs.location);
      let notFoundCount = 0;

      for (let i = 0; i < generated.stops.length; i++) {
        const v = validated[i];
        if (!v || !v.amapFound) {
          notFoundCount++;
          if (v?.warning) routeWarnings.push(v.warning!);
        }

        const drive = (v as unknown as Record<string, unknown>)?._drive as {
          distanceKm: number;
          driveMinutes: number;
        } | null;

        stops[i] = {
          ...stops[i],
          lat: v?.lat || undefined,
          lng: v?.lng || undefined,
          amapValidated: v?.amapFound || false,
          amapFound: v?.amapFound || false,
          amapStatus:
            v?.amapStatus && v.amapStatus !== "unknown"
              ? v.amapStatus
              : undefined,
          distanceKm: i > 0 ? drive?.distanceKm : undefined,
          driveMinutes: i > 0 ? drive?.driveMinutes : undefined,
          warning: v?.warning,
        };
      }

      // 超过一半 POI 未找到 → 失败
      if (notFoundCount > generated.stops.length / 2) {
        return NextResponse.json(
          {
            success: false,
            error: `大部分地点未在地图中找到（${notFoundCount}/${generated.stops.length}），请尝试调整条件重新生成`,
          },
          { status: 422 }
        );
      }
    } else {
      routeWarnings = ["高德地图 Key 未配置，已跳过POI校验"];
    }

    // 计算总距离
    const totalDistance = stops.reduce(
      (sum, s) => sum + (s.distanceKm || 0),
      0
    );

    const route: RoutePlan = {
      title: generated.title,
      stops,
      totalBudget: generated.totalBudget || generated.stops.reduce((s, st) => s + st.estimatedCost, 0),
      totalDistance: Math.round(totalDistance * 10) / 10 || undefined,
      tips: generated.tips,
      warnings: routeWarnings.length > 0 ? routeWarnings : undefined,
    };

    return NextResponse.json({ success: true, data: route });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "输入数据格式不正确", details: e.errors },
        { status: 400 }
      );
    }

    console.error("=== 生成路线失败 ===");
    console.error("Error:", e instanceof Error ? e.message : e);
    if (e instanceof Error && e.stack) console.error("Stack:", e.stack);
    if (e instanceof Error && e.cause) console.error("Cause:", e.cause);
    return NextResponse.json(
      { success: false, error: "生成失败，请重试" },
      { status: 500 }
    );
  }
}
