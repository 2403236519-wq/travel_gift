import { create } from "zustand";
import type { WizardInputs, RoutePlan, RouteDay, RouteStop, Interest, Style } from "@/types";

type WizardStep = 1 | 2 | 3 | 4 | 5;

interface WizardState {
  // 向导步骤
  step: WizardStep;
  setStep: (step: WizardStep) => void;
  nextStep: () => void;
  prevStep: () => void;

  // 用户输入
  inputs: WizardInputs;
  setInterests: (interests: Interest[]) => void;
  setBudget: (budget: number) => void;
  setLocation: (location: string) => void;
  setPeople: (people: number) => void;
  setStyle: (style: Style) => void;

  // 生成结果
  isGenerating: boolean;
  setIsGenerating: (val: boolean) => void;
  route: RoutePlan | null;
  setRoute: (route: RoutePlan) => void;
  giftId: string | null;
  setGiftId: (id: string) => void;

  // 调整后的路线（Step 4 使用）
  adjustedDays: RouteDay[];
  initAdjustedRoute: () => void;
  moveStop: (stopIndex: number, fromDay: number, toDay: number) => void;
  addDay: () => void;
  removeDay: (dayIndex: number) => void;
  resetAdjustedRoute: () => void;
  getAdjustedStops: () => RouteStop[];

  // 重置
  reset: () => void;
}

const defaultInputs: WizardInputs = {
  interests: [],
  budget: 500,
  location: "",
  people: 1,
  style: null,
};

export const useWizardStore = create<WizardState>((set) => ({
  step: 1,
  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 3) as WizardStep })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) as WizardStep })),

  inputs: { ...defaultInputs },
  setInterests: (interests) =>
    set((s) => ({ inputs: { ...s.inputs, interests } })),
  setBudget: (budget) => set((s) => ({ inputs: { ...s.inputs, budget } })),
  setLocation: (location) =>
    set((s) => ({ inputs: { ...s.inputs, location } })),
  setPeople: (people) => set((s) => ({ inputs: { ...s.inputs, people } })),
  setStyle: (style) => set((s) => ({ inputs: { ...s.inputs, style } })),

  isGenerating: false,
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  route: null,
  setRoute: (route) => set({ route }),
  giftId: null,
  setGiftId: (giftId) => set({ giftId }),

  // 调整后的路线
  adjustedDays: [],
  initAdjustedRoute: () =>
    set((s) => {
      if (!s.route) return {};
      return {
        adjustedDays: [{ dayIndex: 0, stops: [...s.route.stops] }],
      };
    }),
  moveStop: (stopIndex, fromDay, toDay) =>
    set((s) => {
      const days = s.adjustedDays.map((d) => ({
        ...d,
        stops: [...d.stops],
      }));
      const [stop] = days[fromDay].stops.splice(stopIndex, 1);
      if (!stop) return {};
      days[toDay].stops.push(stop);
      return { adjustedDays: days };
    }),
  addDay: () =>
    set((s) => ({
      adjustedDays: [
        ...s.adjustedDays,
        { dayIndex: s.adjustedDays.length, stops: [] },
      ],
    })),
  removeDay: (dayIndex) =>
    set((s) => {
      if (s.adjustedDays.length <= 1) return {};
      const days = [...s.adjustedDays];
      const removed = days.splice(dayIndex, 1)[0];
      // 把被删天的 stops 移到第一天
      days[0].stops = [...days[0].stops, ...removed.stops];
      // 重新编号
      return {
        adjustedDays: days.map((d, i) => ({ ...d, dayIndex: i })),
      };
    }),
  resetAdjustedRoute: () =>
    set((s) => {
      if (!s.route) return {};
      return {
        adjustedDays: [{ dayIndex: 0, stops: [...s.route.stops] }],
      };
    }),
  getAdjustedStops: () => {
    const state = useWizardStore.getState();
    return state.adjustedDays.flatMap((d) => d.stops);
  },

  reset: () =>
    set({
      step: 1,
      inputs: { ...defaultInputs },
      route: null,
      giftId: null,
      isGenerating: false,
      adjustedDays: [],
    }),
}));
