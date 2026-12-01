import { create } from "zustand";
import axios from "axios";
import type {
  ITurnoAtencionOptions,
  ITurnoAtencionState,
} from "@/models/ITurnoAtencion";
import {
  closeTurnoAtencionSession,
  executeTurnoAtencionAction,
  fetchTurnoAtencionOptions,
  fetchTurnoAtencionState,
  getTurnoError,
  startTurnoAtencionSession,
} from "../services/turnos.service";

interface ITurnoAtencionResult {
  ok: boolean;
  message: string | null;
}

interface UseStoreTurnoAtencion {
  data: ITurnoAtencionState | null;
  options: ITurnoAtencionOptions;
  error: string | null;
  isLoading: boolean;
  optionsLoading: boolean;
  optionsError: string | null;
  isMutating: boolean;
  loadOptions: () => Promise<void>;
  loadState: (preserveError?: boolean) => Promise<void>;
  startSession: (moduloId: number, serviceIds: number[]) => Promise<ITurnoAtencionResult>;
  closeSession: () => Promise<ITurnoAtencionResult>;
  performAction: (
    input: Parameters<typeof executeTurnoAtencionAction>[0],
  ) => Promise<ITurnoAtencionResult>;
  reset: () => void;
}

const initialState = {
  data: null,
  options: { modules: [], services: [], servicesByHeadquarter: [] },
  error: null,
  isLoading: false,
  optionsLoading: false,
  optionsError: null,
  isMutating: false,
};
const skipped = { ok: false, message: null };

export const useStoreTurnoAtencion = create<UseStoreTurnoAtencion>((set, get) => {
  let version = 0;

  const changeSession = async (request: () => Promise<void>, closing = false) => {
    if (get().isMutating || get().isLoading || (!closing && get().optionsLoading)) return skipped;
    const current = version;
    set({ isMutating: true, error: null });
    try {
      await request();
      if (current !== version) return skipped;
      if (closing) set({ data: null });
      const data = await fetchTurnoAtencionState();
      if (current !== version) return skipped;
      set({ data });
      return { ok: true, message: null };
    } catch (error: unknown) {
      const message = getTurnoError(error);
      if (current === version) set({ error: message });
      return { ok: false, message };
    } finally {
      if (current === version) set({ isMutating: false });
    }
  };

  return {
    ...initialState,

    loadOptions: async () => {
      if (get().optionsLoading || get().isMutating) return;
      const current = version;
      set({ optionsLoading: true, optionsError: null });
      try {
        const options = await fetchTurnoAtencionOptions();
        if (current === version) set({ options });
      } catch (error: unknown) {
        if (current === version) set({ optionsError: getTurnoError(error) });
      } finally {
        if (current === version) set({ optionsLoading: false });
      }
    },

    loadState: async (preserveError = false) => {
      if (get().isLoading || get().isMutating) return;
      const current = version;
      const previousError = preserveError ? get().error : null;
      set({ isLoading: true, error: previousError });
      try {
        const data = await fetchTurnoAtencionState();
        if (current === version) set({ data });
      } catch (error: unknown) {
        if (current === version) set({ error: previousError ?? getTurnoError(error) });
      } finally {
        if (current === version) set({ isLoading: false });
      }
    },

    startSession: (moduloId, serviceIds) =>
      changeSession(() => startTurnoAtencionSession({ moduloId, serviceIds })),
    closeSession: () => changeSession(closeTurnoAtencionSession, true),

    performAction: async (input) => {
      if (get().isMutating || get().isLoading) return skipped;
      const current = version;
      set({ isMutating: true, error: null });
      try {
        const response = await executeTurnoAtencionAction(input);
        if (current !== version) return skipped;
        const state = get().data;
        if (state?.activeTurn && ["FINALIZAR", "TRANSFERIR", "CANCELAR", "NO_ASISTIO"].includes(response.action)) {
          set({ data: { ...state, activeTurn: null } });
        }
        const data = await fetchTurnoAtencionState();
        if (current !== version) return skipped;
        set({
          data,
          error: response.action === "LLAMAR" && !response.turno ? response.message : null,
        });
        return { ok: true, message: response.message };
      } catch (error: unknown) {
        if (current !== version) return skipped;
        const message = getTurnoError(error);
        set({ error: message });
        if (input.action === "LLAMAR" && axios.isAxiosError(error) && error.response?.status === 409) {
          try {
            const data = await fetchTurnoAtencionState();
            if (current === version) set({ data });
          } catch {
            if (current === version) {
              set({ error: `${message} No se pudo actualizar la cola. Usa Actualizar para reintentar.` });
            }
          }
        }
        return { ok: false, message };
      } finally {
        if (current === version) set({ isMutating: false });
      }
    },

    reset: () => {
      version += 1;
      set(initialState);
    },
  };
});
