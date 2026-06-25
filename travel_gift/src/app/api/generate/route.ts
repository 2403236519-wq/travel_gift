import { NextResponse } from "next/server";
import { z } from "zod";
import { generateRoute } from "@/lib/ai";
import { validateStops } from "@/lib/amap";
import type { RoutePlan, RouteStop } from "@/types";

const RequestSchema = z.object({
  preferences: z.array(z.string()).min(1).max(9),
  budget: z.number().min(100).max(10000),
  location: z.string().min(1).max(20),
  daysCount: z.number().min(1).max(30),
  people: z.number().min(1).max(10),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const inputs = RequestSchema.parse(body);

    const generated = await generateRoute({
      preferences: inputs.preferences,
      budget: inputs.budget,
      location: inputs.location,
      daysCount: inputs.daysCount,
      people: inputs.people,
    });

    // 从 days 提取所有 stops
    const allStopsRaw = generated.days.flatMap((d) => d.stops);

    // 高德校验
    const amapConfigured =
      process.env.AMAP_WEB_API_KEY &&
      process.env.AMAP_WEB_API_KEY !== "your_amap_web_api_key_here";

    const validatedStops: RouteStop[] = [];
    let routeWarnings: string[] = [];

    if (amapConfigured) {
      const validated = await validateStops(
        allStopsRaw.map((s) => ({ name: s.name })),
        inputs.location
      );
      let notFound = 0;

      for (let i = 0; i < allStopsRaw.length; i++) {
        const s = allStopsRaw[i];
        const v = validated[i];
        if (!v?.amapFound) notFound++;
        if (v?.warning) routeWarnings.push(v.warning!);
        const drive = (v as unknown as Record<string, unknown>)?._drive as
          | { distanceKm: number; driveMinutes: number }
          | null;

        validatedStops.push({
          name: s.name,
          poiType: s.poiType as RouteStop["poiType"],
          estimatedCost: s.estimatedCost,
          durationMinutes: s.durationMinutes,
          reason: s.reason,
          startTime: String((s as Record<string, unknown>).startTime || ""),
          endTime: String((s as Record<string, unknown>).endTime || ""),
          transport: (s as Record<string, unknown>).transport as string | undefined,
          lat: v?.lat || undefined,
          lng: v?.lng || undefined,
          amapValidated: v?.amapFound || false,
          amapFound: v?.amapFound || false,
          amapStatus: v?.amapStatus && v.amapStatus !== "unknown" ? v.amapStatus : undefined,
          distanceKm: i > 0 ? drive?.distanceKm : undefined,
          driveMinutes: i > 0 ? drive?.driveMinutes : undefined,
          warning: v?.warning,
        });
      }

      if (notFound > 0) {
        routeWarnings.push(`${notFound}/${allStopsRaw.length}个地点未在高德地图找到`);
      }
    } else {
      routeWarnings = ["高德地图 Key 未配置，已跳过POI校验"];
      allStopsRaw.forEach((s) =>
        validatedStops.push({
          name: s.name,
          poiType: s.poiType as RouteStop["poiType"],
          estimatedCost: s.estimatedCost,
          durationMinutes: s.durationMinutes,
          reason: s.reason,
          startTime: String((s as Record<string, unknown>).startTime || ""),
          endTime: String((s as Record<string, unknown>).endTime || ""),
          transport: (s as Record<string, unknown>).transport as string | undefined,
          amapValidated: false,
        })
      );
    }

    // 把校验后的 stops 填回 days
    const days = generated.days.map((day) => ({
      dayLabel: day.dayLabel,
      stops: day.stops
        .map((s) => validatedStops.find((vs) => vs.name === s.name))
        .filter(Boolean) as RouteStop[],
    }));

    const totalDistance = validatedStops.reduce(
      (sum: number, s) => sum + (s.distanceKm || 0),
      0
    );

    const route: RoutePlan = {
      title: generated.title,
      stops: validatedStops,
      days,
      totalBudget:
        generated.totalBudget ||
        allStopsRaw.reduce((s, st) => s + st.estimatedCost, 0),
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
    console.error("=== 生成路线失败 ===", e instanceof Error ? e.message : e);
    return NextResponse.json(
      { success: false, error: "生成失败，请重试" },
      { status: 500 }
    );
  }
}
