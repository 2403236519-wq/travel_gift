import { NextResponse } from "next/server";
import { z } from "zod";
import { StopSchema } from "@/lib/ai";

const RequestSchema = z.object({
  interests: z.array(z.string()).min(1),
  location: z.string().min(1),
  style: z.string().min(1),
  prevStopName: z.string().optional(),
  nextStopName: z.string().optional(),
});

const DEEPSEEK_URL = "https://api.deepseek.com/v1/chat/completions";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const inputs = RequestSchema.parse(body);

    const res = await fetch(DEEPSEEK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content: `你是一个本地旅行路线设计师。只输出一个真实存在的地点。严格JSON格式。`,
          },
          {
            role: "user",
            content: `请为${inputs.location}市推荐一个新地点，替换当前地点。
- 旅行风格: ${inputs.style}
- 兴趣: ${inputs.interests.join("、")}
- 上一个地点: ${inputs.prevStopName || "（起始站）"}
- 下一个地点: ${inputs.nextStopName || "（终点站）"}
- 新地点必须与前后站位置接近（${inputs.location}市内）
- 风格和兴趣要保持一致

只返回一个JSON对象：{"name":"地点名","poiType":"类型","estimatedCost":数字,"durationMinutes":数字,"reason":"理由"}`,
          },
        ],
        temperature: 0.9,
        max_tokens: 300,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: "AI 服务繁忙" },
        { status: 502 }
      );
    }

    const data = await res.json();
    const raw = data.choices[0].message.content;
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = match ? JSON.parse(match[0]) : JSON.parse(raw);

    const result = StopSchema.safeParse(parsed);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: `数据格式不符: ${result.error.issues.map((i) => i.message).join("; ")}`,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (e) {
    console.error("替换节点失败:", e);
    return NextResponse.json(
      { success: false, error: "替换失败，请重试" },
      { status: 500 }
    );
  }
}
