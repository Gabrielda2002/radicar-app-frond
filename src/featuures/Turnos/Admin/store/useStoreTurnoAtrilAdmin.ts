import { create } from "zustand";
import type {
  ITurnoAtrilAdminItem,
  ITurnoAtrilAdminRequest,
  ITurnoAtrilApproveInput,
  ITurnoAtrilApproveResponse,
  ITurnoAtrilUnlinkResponse,
} from "@/models/ITurnosAtril";
import {
  approveTurnoAtril,
  fetchTurnoAtrilRequests,
  fetchTurnoAtriles,
  unlinkTurnoAtril,
} from "../services/turnos-atril-admin.service";
import { getTurnoError } from "../../services/turnos.service";

interface ITurnoAtrilAdminData {
  requests: ITurnoAtrilAdminRequest[];
  atrils: ITurnoAtrilAdminItem[];
}

interface IStoreTurnoAtrilAdmin {
  data: ITurnoAtrilAdminData;
  version: number;
  hasLoaded: boolean;
  error: string | null;
  mutationError: string | null;
  isLoading: boolean;
  isSaving: boolean;
  clearMutationError: () => void;
  load: () => Promise<void>;
  approve: (
    input: ITurnoAtrilApproveInput,
  ) => Promise<ITurnoAtrilApproveResponse | null>;
  unlink: (headquarterId: number) => Promise<ITurnoAtrilUnlinkResponse | null>;
  reset: () => void;
}

const emptyData: ITurnoAtrilAdminData = { requests: [], atrils: [] };

let mutationSequence = 0;
let activeMutation = 0;

const beginMutation = (): number => {
  activeMutation = ++mutationSequence;
  return activeMutation;
};

const isActiveMutation = (mutation: number): boolean =>
  activeMutation === mutation;

export const useStoreTurnoAtrilAdmin = create<IStoreTurnoAtrilAdmin>(
  (set, get) => ({
    data: emptyData,
    version: 0,
    hasLoaded: false,
    error: null,
    mutationError: null,
    isLoading: false,
    isSaving: false,

    clearMutationError: () => set({ mutationError: null }),

    load: async () => {
      const version = get().version + 1;
      set({
        version,
        isLoading: true,
        error: null,
        mutationError: null,
      });
      try {
        const [requests, atrils] = await Promise.all([
          fetchTurnoAtrilRequests(),
          fetchTurnoAtriles(),
        ]);
        if (get().version === version) set({ data: { requests, atrils } });
      } catch (error: unknown) {
        if (get().version === version)
          set({ error: getTurnoError(error) });
      } finally {
        if (get().version === version)
          set({ isLoading: false, hasLoaded: true });
      }
    },

    approve: async (input) => {
      if (get().isSaving) return null;
      const mutation = beginMutation();
      set({ isSaving: true, mutationError: null });
      try {
        const result = await approveTurnoAtril(input);
        return isActiveMutation(mutation) ? result : null;
      } catch (error: unknown) {
        if (isActiveMutation(mutation))
          set({ mutationError: getTurnoError(error) });
        return null;
      } finally {
        if (isActiveMutation(mutation)) set({ isSaving: false });
      }
    },

    unlink: async (headquarterId) => {
      if (get().isSaving) return null;
      const mutation = beginMutation();
      set({ isSaving: true, mutationError: null });
      try {
        const result = await unlinkTurnoAtril(headquarterId);
        return isActiveMutation(mutation) ? result : null;
      } catch (error: unknown) {
        if (isActiveMutation(mutation))
          set({ mutationError: getTurnoError(error) });
        return null;
      } finally {
        if (isActiveMutation(mutation)) set({ isSaving: false });
      }
    },

    reset: () => {
      activeMutation = ++mutationSequence;
      set(({ version }) => ({
        data: emptyData,
        version: version + 1,
        hasLoaded: false,
        error: null,
        mutationError: null,
        isLoading: false,
        isSaving: false,
      }));
    },
  }),
);
