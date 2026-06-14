import { create } from 'zustand';
import type { HolidayPlan, ForecastResult } from '../../shared/types';

interface HolidayState {
  currentPlan: HolidayPlan | null;
  forecastResult: ForecastResult | null;
  setCurrentPlan: (plan: HolidayPlan) => void;
  setForecastResult: (result: ForecastResult) => void;
  clearPlan: () => void;
}

export const useHolidayStore = create<HolidayState>((set) => ({
  currentPlan: null,
  forecastResult: null,
  setCurrentPlan: (plan: HolidayPlan) => set({ currentPlan: plan }),
  setForecastResult: (result: ForecastResult) => set({ forecastResult: result }),
  clearPlan: () => set({ currentPlan: null, forecastResult: null }),
}));
