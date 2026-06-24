import { NextResponse } from "next/server";
import { searchPOI } from "@/lib/amap";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("keyword");
  const city = searchParams.get("city") || "";

  if (!keyword) {
    return NextResponse.json(
      { success: false, error: "缺少 keyword 参数" },
      { status: 400 }
    );
  }

  try {
    const pois = await searchPOI(keyword, city);
    return NextResponse.json({ success: true, data: pois });
  } catch (e) {
    console.error("POI搜索失败:", e);
    return NextResponse.json(
      { success: false, error: "搜索失败" },
      { status: 500 }
    );
  }
}
