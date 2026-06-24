const AMAP_KEY = process.env.AMAP_WEB_API_KEY!;
const AMAP_BASE = "https://restapi.amap.com/v3";

// ==================== 类型 ====================
interface AmapPOI {
  id: string;
  name: string;
  location: string; // "lng,lat"
  address: string;
  pname: string; // 省
  cityname: string;
  biz_type?: string;
  business_area?: string;
}

export interface ValidatedStop {
  name: string;
  lat: number;
  lng: number;
  address: string;
  amapFound: boolean;
  amapStatus: "open" | "closed" | "temporarily_closed" | "unknown";
  warning?: string;
}

export interface DriveInfo {
  distanceKm: number;
  driveMinutes: number;
}

// ==================== POI搜索 ====================
export async function searchPOI(
  keyword: string,
  city: string
): Promise<AmapPOI[]> {
  if (!AMAP_KEY || AMAP_KEY === "your_amap_web_api_key_here") {
    console.warn("高德 API Key 未配置，跳过POI搜索");
    return [];
  }

  const url = new URL(`${AMAP_BASE}/place/text`);
  url.searchParams.set("key", AMAP_KEY);
  url.searchParams.set("keywords", keyword);
  url.searchParams.set("city", city);
  url.searchParams.set("offset", "5");
  url.searchParams.set("extensions", "all");

  try {
    const res = await fetch(url.toString());
    const data = await res.json();
    if (data.status === "1" && data.pois) {
      return data.pois.map((p: Record<string, unknown>) => ({
        id: p.id as string,
        name: p.name as string,
        location: p.location as string,
        address: p.address as string,
        pname: p.pname as string,
        cityname: p.cityname as string,
        biz_type: p.biz_type as string | undefined,
        business_area: p.business_area as string | undefined,
      }));
    }
    return [];
  } catch (e) {
    console.error("高德POI搜索失败:", e);
    return [];
  }
}

// ==================== 驾车路径 ====================
export async function drivingDirection(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  city: string
): Promise<DriveInfo | null> {
  if (!AMAP_KEY || AMAP_KEY === "your_amap_web_api_key_here") {
    return null;
  }

  const url = new URL(`${AMAP_BASE}/direction/driving`);
  url.searchParams.set("key", AMAP_KEY);
  url.searchParams.set("origin", `${origin.lng},${origin.lat}`);
  url.searchParams.set("destination", `${destination.lng},${destination.lat}`);
  url.searchParams.set("city", city);
  url.searchParams.set("strategy", "0"); // 速度优先

  try {
    const res = await fetch(url.toString());
    const data = await res.json();
    if (data.status === "1" && data.route?.paths?.[0]) {
      const path = data.route.paths[0];
      return {
        distanceKm: Math.round(path.distance / 100) / 10, // 米→公里，保留1位
        driveMinutes: Math.round(path.duration / 60),
      };
    }
    return null;
  } catch (e) {
    console.error("高德路径规划失败:", e);
    return null;
  }
}

// ==================== 批量校验 ====================
export async function validateStops(
  stops: { name: string; poiType?: string }[],
  city: string
): Promise<ValidatedStop[]> {
  const results: ValidatedStop[] = [];

  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i];
    const pois = await searchPOI(stop.name, city);

    if (pois.length === 0) {
      results.push({
        name: stop.name,
        lat: 0,
        lng: 0,
        address: "",
        amapFound: false,
        amapStatus: "unknown",
        warning: `未在地图中找到"${stop.name}"`,
      });
      continue;
    }

    const poi = pois[0];
    const [lngStr, latStr] = poi.location.split(",");

    // 判断营业状态
    let amapStatus: ValidatedStop["amapStatus"] = "unknown";
    if (poi.business_area) {
      const biz = poi.business_area;
      if (biz.includes("关闭") || biz.includes("停业")) {
        amapStatus = "closed";
        results.push({
          name: stop.name,
          lat: parseFloat(latStr),
          lng: parseFloat(lngStr),
          address: poi.address,
          amapFound: true,
          amapStatus,
          warning: `"${stop.name}"可能已关闭`,
        });
        continue;
      }
    }

    results.push({
      name: stop.name,
      lat: parseFloat(latStr),
      lng: parseFloat(lngStr),
      address: poi.address,
      amapFound: true,
      amapStatus,
    });
  }

  // 计算相邻站距离
  for (let i = 1; i < results.length; i++) {
    const prev = results[i - 1];
    const curr = results[i];
    if (prev.amapFound && curr.amapFound) {
      const drive = await drivingDirection(
        { lat: prev.lat, lng: prev.lng },
        { lat: curr.lat, lng: curr.lng },
        city
      );
      // 存储到结果中（后面合并用）
      (curr as unknown as Record<string, unknown>)._drive = drive;
    }
  }

  return results;
}
