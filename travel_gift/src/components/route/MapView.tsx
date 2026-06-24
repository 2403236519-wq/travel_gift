"use client";

import { useEffect, useRef, useState } from "react";
import type { RouteStop } from "@/types";

interface MapViewProps {
  stops: RouteStop[];
  className?: string;
}

export function MapView({ stops, className }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let map: any = null;
    let mounted = true;

    async function initMap() {
      try {
        const AMapLoader = (await import("@amap/amap-jsapi-loader")).default;
        const AMap = await AMapLoader.load({
          key: process.env.NEXT_PUBLIC_AMAP_JS_API_KEY || "",
          version: "2.0",
        });

        if (!mounted || !containerRef.current) return;

        // 过滤有坐标的 stop
        const validStops = stops.filter((s) => s.lat && s.lng);
        if (validStops.length === 0) {
          setError("暂无地图数据");
          setLoading(false);
          return;
        }

        // 创建地图
        map = new AMap.Map(containerRef.current, {
          zoom: 12,
          center: [validStops[0].lng, validStops[0].lat],
          resizeEnable: true,
        });

        // 添加标记
        const markers = validStops.map((stop, i) => {
          const marker = new AMap.Marker({
            position: [stop.lng!, stop.lat!],
            title: stop.name,
            label: {
              content: `<div style="background:#1a1a1a;color:#fff;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:bold;">${i + 1}</div>`,
              offset: new AMap.Pixel(0, -32),
            },
          });
          marker.setMap(map);
          return marker;
        });

        // 绘制路线
        if (validStops.length >= 2) {
          const path = validStops.map((s) => [s.lng!, s.lat!]);
          const polyline = new AMap.Polyline({
            path,
            strokeColor: "#f59e0b",
            strokeWeight: 4,
            strokeOpacity: 0.8,
            showDir: true,
            lineJoin: "round",
          });
          polyline.setMap(map);
        }

        // 自适应视野
        map.setFitView(markers, false, [60, 60, 60, 60]);
        setLoading(false);
      } catch {
        if (mounted) {
          setError("地图加载失败");
          setLoading(false);
        }
      }
    }

    initMap();

    return () => {
      mounted = false;
      if (map && typeof map.destroy === "function") {
        map.destroy();
      }
    };
  }, [stops]);

  if (error) {
    return (
      <div
        className={`flex items-center justify-center bg-muted rounded-2xl h-[250px] ${className}`}
      >
        <p className="text-sm text-muted-foreground">🗺️ {error}</p>
      </div>
    );
  }

  return (
    <div className={`relative rounded-2xl overflow-hidden ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
          <div className="text-3xl animate-spin">🗺️</div>
        </div>
      )}
      <div ref={containerRef} className="w-full h-[300px]" />
    </div>
  );
}
