import { create } from "zustand";
import axios from "axios";
import type { ITurnoTvState } from "@/models/ITurnos";
import { fetchTurnoTvState, getTurnoError } from "../services/turnos.service";

interface UseStoreTurnoTv {
  data: ITurnoTvState | null;
  error: string | null;
  isLoading: boolean;
  isLiveConnected: boolean;
  version: number;
  load: (slug: string, floorId?: string) => Promise<void>;
  setIsLiveConnected: (connected: boolean) => void;
  reset: () => void;
}

const initialState = {
  data: null,
  error: null,
  isLoading: false,
  isLiveConnected: false,
};

export const useStoreTurnoTv = create<UseStoreTurnoTv>((set, get) => ({
  ...initialState,
  version: 0,

  load: async (slug, floorId) => {
    const version = get().version + 1;
    set({ version, isLoading: true });
    try {
      const data = await fetchTurnoTvState(slug, floorId);
      if (get().version === version) set({ data, error: null });
    } catch (error: unknown) {
      if (get().version !== version) return;
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      set({
        error: getTurnoError(error),
        ...(status === 400 || status === 404 ? { data: null } : {}),
      });
    } finally {
      if (get().version === version) set({ isLoading: false });
    }
  },

  setIsLiveConnected: (isLiveConnected) => set({ isLiveConnected }),
  reset: () => set({ ...initialState, version: get().version + 1 }),
}));
