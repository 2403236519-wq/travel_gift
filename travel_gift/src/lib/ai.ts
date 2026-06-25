import { z } from "zod";

// ==================== Zod Schema ====================
export const StopSchema = z.object({
  name: z.string().min(1).describe("POI全名"),
  poiType: z.enum(["attraction","restaurant","cafe","shopping","nature","entertainment","hotel","other"]).describe("类型"),
  estimatedCost: z.number().min(0).describe("花费（元）"),
  durationMinutes: z.number().min(0).max(300).describe("停留分钟"),
  reason: z.string().min(1).max(80).describe("推荐理由"),
  startTime: z.string().describe("开始时间，如'09:00'"),
  endTime: z.string().describe("结束时间，如'11:30'"),
  transport: z.string().optional().describe("从上一站过来的交通方式+时间，如'步行15分钟'"),
});

const DaySchema = z.object({
  dayLabel: z.string().describe("如 'Day 1' 或 '第1天'"),
  stops: z.array(StopSchema).min(1).max(8).describe("当天停留点"),
});

export const RoutePlanSchema = z.object({
  title: z.string().min(1).max(30).describe("路线名称"),
  days: z.array(DaySchema).min(1).max(7).describe("按天分组的路线"),
  totalBudget: z.number().min(0).describe("预估总花费（所有天合计）"),
  tips: z.string().max(200).optional().describe("出行贴士"),
});

export type GeneratedRoute = z.infer<typeof RoutePlanSchema>;

// ==================== Prompt ====================
const SYSTEM_PROMPT = `你是专业旅行规划师。为用户城市生成一日游路线。

关键规则：
1. 相邻景点距离不得超过5公里（确保步行或短途打车可达）
2. 必须有明确时间安排：startTime和endTime，如"09:00"-"11:00"
3. 每天必须包含至少1个餐厅（午餐）和1个咖啡馆/茶馆（下午茶）
4. 多日路线每天最后1个stop必须是酒店（poiType:hotel）
5. 第一个stop的开始时间建议设为09:00，后续stop紧密衔接
6. 相邻stop之间填写transport字段（如"步行15分钟"或"打车10分钟 约15元"）
7. 只用真实具体的地名（如"西湖"而非"某公园"）

JSON结构：
{"title":"XX市YY路线","days":[{"dayLabel":"Day 1","stops":[{"name":"POI名","poiType":"attraction|restaurant|cafe|shopping|nature|entertainment|hotel|other","estimatedCost":0,"durationMinutes":60,"reason":"理由","startTime":"09:00","endTime":"11:00","transport":"步行10分钟"}]}],"totalBudget":0,"tips":"贴士"}`

function buildUserPrompt(inputs: {
  preferences: string[];
  budget: number;
  location: string;
  daysCount: number;
  people: number;
}): string {
  const stopsPerDay = Math.min(6, 4 + Math.floor(inputs.daysCount));
  const c = inputs.location;
  return `为${c}市设计${inputs.daysCount}天详细旅行计划。

要求：
- 每天${stopsPerDay}个站点（含午餐、下午茶、酒店）
- 相邻站点间距<5公里，步行或短途打车
- 每个站点标注明确的开始/结束时间
- 偏好：${inputs.preferences.join("、")}
- 总预算：${inputs.budget}元，${inputs.people}人
- 所有地点必须在${c}市内，不可跨城市`;
}

// ==================== 核心生成函数 ====================
const DEEPSEEK_URL = "https://api.deepseek.com/v1/chat/completions";

async function callDeepSeek(
  messages: { role: string; content: string }[]
): Promise<string> {
  const res = await fetch(DEEPSEEK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages,
      temperature: 0.85,
      max_tokens: 8000,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API error ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

function extractJSON(text: string): string {
  const match = text.match(/```json\n?([\s\S]*?)\n?```/);
  if (match) return match[1];
  const braceMatch = text.match(/\{[\s\S]*\}/);
  if (braceMatch) return braceMatch[0];
  return text;
}

export async function generateRoute(inputs: {
  preferences: string[];
  budget: number;
  location: string;
  daysCount: number;
  people: number;
}): Promise<GeneratedRoute> {
  let lastError: string | null = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = await callDeepSeek([
        { role: "system", content: SYSTEM_PROMPT + `\n\n当前任务必须只推荐${inputs.location}市的真实地点。` },
        { role: "user", content: buildUserPrompt(inputs) },
      ]);

      const json = extractJSON(raw);
      const parsed = JSON.parse(json);

      const result = RoutePlanSchema.safeParse(parsed);
      if (result.success) return result.data;

      console.warn(
        `第${attempt + 1}次解析失败:`,
        JSON.stringify(result.error.issues.slice(0, 3))
      );
      lastError = `格式不符: ${result.error.issues.map(i => i.message).join("; ")}`;
    } catch (e) {
      console.error(`第${attempt + 1}次失败:`, e instanceof Error ? e.message : e);
      lastError = e instanceof Error ? e.message : "Unknown error";
    }
  }

  throw new Error(lastError || "生成失败");
}
