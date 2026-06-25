import { create } from "zustand";
import type { WizardInputs, RoutePlan, RouteDay, RouteStop, Preference } from "@/types";

type WizardStep = 1 | 2 | 3 | 4 | 5;

interface WizardState {
  step: WizardStep;
  setStep: (step: WizardStep) => void;
  nextStep: () => void;
  prevStep: () => void;

  inputs: WizardInputs;
  setLocation: (location: string) => void;
  setDateRange: (startDate: string, endDate: string) => void;
  setPeople: (people: number) => void;
  setBudget: (budget: number) => void;
  setPreferences: (preferences: Preference[]) => void;

  isGenerating: boolean;
  setIsGenerating: (val: boolean) => void;
  route: RoutePlan | null;
  setRoute: (route: RoutePlan) => void;
  giftId: string | null;
  setGiftId: (id: string) => void;

  // 调整后的路线
  adjustedDays: RouteDay[];
  initAdjustedRoute: () => void;
  moveStop: (stopIndex: number, fromDay: number, toDay: number) => void;
  addStopToDay: (stop: RouteStop, dayIndex: number) => void;
  addDay: () => void;
  removeDay: (dayIndex: number) => void;
  resetAdjustedRoute: () => void;
  recalcTimes: () => void;

  reset: () => void;
}

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}
function getTomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}
function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000) + 1);
}

const defaultInputs: WizardInputs = {
  location: "",
  startDate: getToday(),
  endDate: getTomorrow(),
  daysCount: 2,
  people: 1,
  budget: 500,
  preferences: [],
};

export const useWizardStore = create<WizardState>((set) => ({
  step: 1,
  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 5) as WizardStep })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) as WizardStep })),

  inputs: { ...defaultInputs },
  setLocation: (location) => set((s) => ({ inputs: { ...s.inputs, location } })),
  setDateRange: (startDate, endDate) =>
    set((s) => ({
      inputs: { ...s.inputs, startDate, endDate, daysCount: daysBetween(startDate, endDate) },
    })),
  setPeople: (people) => set((s) => ({ inputs: { ...s.inputs, people } })),
  setBudget: (budget) => set((s) => ({ inputs: { ...s.inputs, budget } })),
  setPreferences: (preferences) => set((s) => ({ inputs: { ...s.inputs, preferences } })),

  isGenerating: false,
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  route: null,
  setRoute: (route) => set({ route }),
  giftId: null,
  setGiftId: (giftId) => set({ giftId }),

  adjustedDays: [],
  initAdjustedRoute: () =>
    set((s) => {
      if (!s.route) return {};
      if (s.route.days && s.route.days.length > 0) {
        return {
          adjustedDays: s.route.days.map((d: RouteDay) => ({
            dayLabel: d.dayLabel,
            stops: [...d.stops],
          })),
        };
      }
      return {
        adjustedDays: [{ dayLabel: "Day 1", stops: [...s.route.stops] }],
      };
    }),
  moveStop: (stopIndex: number, fromDay: number, toDay: number) =>
    set((s) => {
      const days: RouteDay[] = s.adjustedDays.map((d: RouteDay) => ({
        ...d,
        stops: [...d.stops],
      }));
      const [stop] = days[fromDay].stops.splice(stopIndex, 1);
      if (!stop) return {};
      days[toDay].stops.push(stop);
      return { adjustedDays: days };
    }),
  addStopToDay: (stop: RouteStop, dayIndex: number) =>
    set((s) => {
      const days = s.adjustedDays.map((d: RouteDay, i: number) =>
        i === dayIndex ? { ...d, stops: [...d.stops, stop] } : { ...d, stops: [...d.stops] }
      );
      return { adjustedDays: days };
    }),
  addDay: () =>
    set((s) => ({
      adjustedDays: [
        ...s.adjustedDays,
        { dayLabel: `Day ${s.adjustedDays.length + 1}`, stops: [] as RouteStop[] },
      ],
    })),
  removeDay: (dayIndex: number) =>
    set((s) => {
      if (s.adjustedDays.length <= 1) return {};
      const days = [...s.adjustedDays];
      const removed = days.splice(dayIndex, 1)[0];
      days[0].stops = [...days[0].stops, ...removed.stops];
      return {
        adjustedDays: days.map((d: RouteDay, i: number) => ({ ...d, dayLabel: `Day ${i + 1}` })),
      };
    }),
  recalcTimes: () =>
    set((s) => {
      const days = s.adjustedDays.map((day: RouteDay) => {
        let t = 540; // 09:00
        const stops = day.stops.map((stop: RouteStop) => {
          const dur = stop.durationMinutes || 60;
          if (stop.poiType === "restaurant" && t < 720) t = 720;
          const start = t; const end = start + dur; t = end + 15;
          const f = (m: number) => `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
          return { ...stop, startTime: f(start), endTime: f(end) };
        });
        return { ...day, stops };
      });
      return { adjustedDays: days };
    }),
  resetAdjustedRoute: () =>
    set((s) => {
      if (!s.route) return {};
      return {
        adjustedDays: [{ dayLabel: "Day 1", stops: [...s.route.stops] }],
      };
    }),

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
