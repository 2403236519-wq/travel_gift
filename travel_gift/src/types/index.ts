// ==================== 用户输入 ====================
export type Interest =
  | "美食" | "人文" | "自然" | "购物" | "运动" | "拍照";

export type Style = "文艺" | "探险" | "悠闲" | "潮玩";

export interface WizardInputs {
  interests: Interest[];
  budget: number;
  location: string;
  people: number;
  style: Style | null;
}

// ==================== POI类型 ====================
export type PoiType =
  | "attraction"  // 景点
  | "restaurant"  // 餐厅
  | "cafe"        // 咖啡馆
  | "shopping"    // 购物
  | "nature"      // 自然风光
  | "entertainment" // 娱乐
  | "other";

// ==================== 路线数据 ====================
export interface RouteStop {
  name: string;
  poiType: PoiType;
  estimatedCost: number;
  durationMinutes: number;
  reason: string;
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

// 多天路线
export interface RouteDay {
  dayIndex: number;
  stops: RouteStop[];
}

export interface RoutePlan {
  title: string;
  stops: RouteStop[];       // 原始单天列表
  days?: RouteDay[];         // 调整后的多天分组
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
