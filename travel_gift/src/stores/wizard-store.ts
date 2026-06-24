import { create } from "zustand";
import type { WizardInputs, RoutePlan, Interest, Style } from "@/types";

type WizardStep = 1 | 2 | 3;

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

  reset: () =>
    set({
      step: 1,
      inputs: { ...defaultInputs },
      route: null,
      giftId: null,
      isGenerating: false,
    }),
}));
