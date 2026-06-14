import { create } from 'zustand';

interface AppState {
  selectedCity: string;
  selectedDistrict: string;
  setSelectedCity: (city: string) => void;
  setSelectedDistrict: (district: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedCity: '北京市',
  selectedDistrict: '',
  setSelectedCity: (city: string) => set({ selectedCity: city }),
  setSelectedDistrict: (district: string) => set({ selectedDistrict: district }),
}));
