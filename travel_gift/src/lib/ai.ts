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

export const RoutePlanSchema = z.object({
  title: z.string().min(1).max(30).describe("路线名称，不超过30字"),
  stops: z.array(StopSchema).min(3).max(20).describe("停留点列表，3-20个"),
  totalBudget: z.number().min(0).describe("预估总花费"),
  tips: z.string().max(200).optional().describe("出行小贴士"),
});

export type GeneratedRoute = z.infer<typeof RoutePlanSchema>;

// ==================== Prompt ====================
const SYSTEM_PROMPT = `你是一个专业的本地旅行路线设计师。为用户生成半日/一日游路线。

关键规则：
1. 你必须只推荐用户指定城市内的地点。如果用户说"杭州"，你只能推荐杭州的景点（如西湖、灵隐寺），严禁推荐其他城市
2. 地点名称必须是真实的、具体的名称（如"西湖"、"灵隐寺"、"知味观"），严禁使用"城市公园"、"老字号面馆"等通用描述
3. 相邻POI之间的驾车距离不应超过20公里（同城路线）
4. 总花费不能超过用户预算
5. 严格遵循用户指定的旅行风格

你必须返回如下JSON格式，不要输出其他内容：
{
  "title": "路线名称",
  "stops": [
    {
      "name": "具体POI名称",
      "poiType": "attraction|restaurant|cafe|shopping|nature|entertainment|other",
      "estimatedCost": 数字,
      "durationMinutes": 数字,
      "reason": "推荐理由"
    }
  ],
  "totalBudget": 数字,
  "tips": "出行贴士"
}`;

function buildUserPrompt(inputs: {
  preferences: string[];
  budget: number;
  location: string;
  daysCount: number;
  people: number;
}): string {
  const totalStops = Math.min(8, 3 + inputs.daysCount * 2);
  return `城市：${inputs.location}

为${inputs.location}设计一条${inputs.daysCount}天旅行路线，包含${totalStops}个停留点。

- 偏好: ${inputs.preferences.join("、")}
- 总预算: ${inputs.budget}元
- 人数: ${inputs.people}人
- 天数: ${inputs.daysCount}天

所有地点在${inputs.location}市内，真实存在。`;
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
    throw new Error(`DeepSeek API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

function extractJSON(text: string): string {
  // 尝试提取 JSON 块
  const match = text.match(/```json\n?([\s\S]*?)\n?```/);
  if (match) return match[1];
  // 尝试直接匹配 {...}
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

  // 最多重试 2 次
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = await callDeepSeek([
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(inputs) },
      ]);

      const json = extractJSON(raw);
      const parsed = JSON.parse(json);

      // Zod 校验
      const result = RoutePlanSchema.safeParse(parsed);
      if (result.success) return result.data;

      console.warn(
        `第${attempt + 1}次解析失败:`,
        result.error.issues.map((i) => i.path.join(".") + ": " + i.message)
      );
      lastError = `数据格式不符: ${result.error.issues
        .slice(0, 3)
        .map((i) => i.message)
        .join("; ")}`;
    } catch (e) {
      console.warn(`第${attempt + 1}次调用失败:`, e);
      lastError = e instanceof Error ? e.message : "Unknown error";
    }
  }

  throw new Error(lastError || "生成失败");
}
