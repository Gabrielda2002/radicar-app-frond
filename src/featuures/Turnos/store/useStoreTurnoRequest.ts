import { create } from "zustand";
import type {
  ITurnoIdentity,
  ITurnoRequest,
  ITurnoSedeConfig,
  ITurnoVerification,
  TurnoIssueResultType,
} from "@/models/ITurnos";
import {
  createTurnoTicket,
  fetchTurnoConfig,
  getTurnoError,
  getTurnoErrorStatus,
  verifyTurnoPatient,
} from "../services/turnos.service";

interface ITurnoRequestData {
  slug: string;
  config: ITurnoSedeConfig | null;
  verification: ITurnoVerification | null;
}

interface UseStoreTurnoRequest {
  data: ITurnoRequestData;
  error: string | null;
  errorStatus: number | null;
  isLoading: boolean;
  version: number;
  load: (slug: string) => Promise<void>;
  refreshConfig: (slug: string) => Promise<ITurnoSedeConfig | null>;
  verify: (identity: ITurnoIdentity) => Promise<ITurnoVerification | null>;
  submit: (request: ITurnoRequest) => Promise<TurnoIssueResultType | null>;
  clearError: () => void;
  clearVerification: () => void;
  reset: () => void;
}

const emptyData: ITurnoRequestData = {
  slug: "",
  config: null,
  verification: null,
};

export const useStoreTurnoRequest = create<UseStoreTurnoRequest>(
  (set, get) => ({
    data: emptyData,
    error: null,
    errorStatus: null,
    isLoading: false,
    version: 0,

    load: async (slug) => {
      const version = get().version + 1;
      set({
        version,
        data: { ...emptyData, slug },
        error: null,
        errorStatus: null,
        isLoading: true,
      });
      try {
        const config = await fetchTurnoConfig(slug);
        if (get().version === version) set({ data: { ...get().data, config } });
      } catch (error: unknown) {
        if (get().version === version)
          set({
            error: getTurnoError(error),
            errorStatus: getTurnoErrorStatus(error),
          });
      } finally {
        if (get().version === version) set({ isLoading: false });
      }
    },

    refreshConfig: async (slug) => {
      const currentVersion = get().version;
      try {
        const config = await fetchTurnoConfig(slug);
        if (
          slug &&
          get().version === currentVersion &&
          get().data.slug === slug
        ) {
          set((state) => ({ data: { ...state.data, config } }));
        }
        return config;
      } catch {
        return null;
      }
    },

    verify: async (identity) => {
      if (get().isLoading) return null;
      const version = get().version + 1;
      set({ version, error: null, errorStatus: null, isLoading: true });
      try {
        const verification = await verifyTurnoPatient(identity);
        if (get().version !== version) return null;
        set({ data: { ...get().data, verification } });
        return verification;
      } catch (error: unknown) {
        if (get().version === version)
          set({
            error: getTurnoError(error),
            errorStatus: getTurnoErrorStatus(error),
          });
        return null;
      } finally {
        if (get().version === version) set({ isLoading: false });
      }
    },

    submit: async (request) => {
      if (get().isLoading) return null;
      const version = get().version + 1;
      set({ version, error: null, errorStatus: null, isLoading: true });
      try {
        // Recuperar primero evita repetir una emisión cuya respuesta se haya perdido.
        const current = await verifyTurnoPatient({
          documentNumber: request.documentNumber,
        });
        if (get().version !== version) return null;
        const result = current.activeTurn
          ? { activeTicket: current.activeTurn }
          : await createTurnoTicket(request);
        return get().version === version ? result : null;
      } catch (error: unknown) {
        if (get().version === version)
          set({
            error: getTurnoError(error),
            errorStatus: getTurnoErrorStatus(error),
          });
        return null;
      } finally {
        if (get().version === version) set({ isLoading: false });
      }
    },

    clearError: () => set({ error: null, errorStatus: null }),

    clearVerification: () =>
      set({
        data: { ...get().data, verification: null },
        error: null,
        errorStatus: null,
        version: get().version + 1,
      }),

    reset: () =>
      set({
        data: emptyData,
        error: null,
        errorStatus: null,
        isLoading: false,
        version: get().version + 1,
      }),
  }),
);
