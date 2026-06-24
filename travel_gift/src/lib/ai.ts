import { z } from "zod";

// ==================== Zod Schema ====================
export const StopSchema = z.object({
  name: z.string().min(1).describe("POI全名，必须是真实存在的地点"),
  poiType: z
    .enum([
      "attraction",
      "restaurant",
      "cafe",
      "shopping",
      "nature",
      "entertainment",
      "other",
    ])
    .describe("地点类型"),
  estimatedCost: z.number().min(0).describe("预估花费（元）"),
  durationMinutes: z.number().min(10).max(300).describe("建议停留时间（分钟）"),
  reason: z.string().min(1).max(80).describe("推荐理由，一句话"),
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
const SYSTEM_PROMPT = `你是旅行路线设计师。严格使用用户指定城市的真实POI。禁止使用"老字号小吃店""城市公园"等泛化名称，必须用"西湖""知味观"这样的具体真实名称。

JSON结构：
{"title":"路线名","days":[{"dayLabel":"Day 1","stops":[{"name":"具体POI名","poiType":"attraction|restaurant|cafe|shopping|nature|entertainment|other","estimatedCost":0,"durationMinutes":60,"reason":"理由"}]}],"totalBudget":0,"tips":"贴士"}`

function buildUserPrompt(inputs: {
  preferences: string[];
  budget: number;
  location: string;
  daysCount: number;
  people: number;
}): string {
  const totalStops = Math.min(10, 3 + inputs.daysCount * 2);
  const c = inputs.location;
  return `重要：以下所有地点必须是${c}市内的真实POI，绝对不能推荐${c}市以外的地方。

为${c}市设计${inputs.daysCount}天路线，${totalStops}个${c}市POI。
偏好：${inputs.preferences.join("、")}
预算${inputs.budget}元，${inputs.people}人

JSON要求：
- title必须包含"${c}"
- stops所有name必须是${c}的真实地点
- 禁止出现${c}以外城市的任何POI`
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
      max_tokens: 4000,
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
