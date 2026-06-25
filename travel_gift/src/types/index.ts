// ==================== 用户输入 ====================
export type Preference =
  | "经典必玩"
  | "拍照出片"
  | "自然风光"
  | "吃吃喝喝"
  | "逛街购物"
  | "文艺展览"
  | "小众探索"
  | "citywalk"
  | "历史古建";

export interface WizardInputs {
  location: string;
  startDate: string;   // YYYY-MM-DD
  endDate: string;      // YYYY-MM-DD
  daysCount: number;    // 自动计算
  people: number;
  budget: number;
  preferences: Preference[];
}

// ==================== POI类型 ====================
export type PoiType =
  | "attraction"  // 景点
  | "restaurant"  // 餐厅
  | "cafe"        // 咖啡馆
  | "shopping"    // 购物
  | "nature"      // 自然风光
  | "entertainment" // 娱乐
  | "hotel"       // 酒店
  | "other";

// ==================== 路线数据 ====================
export interface RouteStop {
  name: string;
  poiType: PoiType;
  estimatedCost: number;
  durationMinutes: number;
  reason: string;
  startTime: string;    // "09:00"
  endTime: string;       // "11:30"
  transport?: string;    // "步行15分钟" | "打车20分钟"
  // 高德校验后填充
  lat?: number;
  lng?: number;
  amapValidated?: boolean;
  amapFound?: boolean;
  amapStatus?: "open" | "closed" | "temporarily_closed";
  distanceKm?: number;
  driveMinutes?: number;
  warning?: string;
}

export interface RouteDay {
  dayLabel: string;          // "Day 1" | "第1天"
  stops: RouteStop[];
}

export interface RoutePlan {
  title: string;
  stops: RouteStop[];       // 兼容旧版：全部站点的平铺列表
  days: RouteDay[];          // AI 直接输出的按天分组
  totalBudget: number;
  totalDistance?: number;
  tips?: string;
  warnings?: string[];
}

// ==================== 完整盲盒 ====================
export interface Gift {
  id: string;
  createdAt: number;
  inputs: WizardInputs;
  route: RoutePlan;
}

// ==================== localStorage结构 ====================
export interface StoredData {
  version: 1;
  history: Gift[];
  bookmarks: string[];
}

// ==================== API类型 ====================
export interface GenerateRequest {
  interests: string[];
  budget: number;
  location: string;
  people: number;
  style: string;
}

export interface GenerateResponse {
  success: boolean;
  data?: RoutePlan;
  error?: string;
}

export interface ReplaceStopRequest {
  giftId: string;
  stopIndex: number;
  interests: string[];
  budget: number;
  location: string;
  style: string;
  contextStops: {
    prev?: string;
    next?: string;
  };
}

export interface ReplaceStopResponse {
  success: boolean;
  data?: RouteStop;
  error?: string;
}
