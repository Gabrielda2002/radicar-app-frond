import { create } from "zustand";
import type { ITurnoClassificationAdmin } from "@/models/ITurnoAdmin";
import {
  createTurnoClassification,
  deleteTurnoClassification,
  fetchTurnoClassifications,
  getTurnoError,
  updateTurnoClassification,
} from "../services/turnos-admin.service";

interface IStoreTurnoClassifications {
  data: ITurnoClassificationAdmin[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  load: () => Promise<void>;
  save: (values: Omit<ITurnoClassificationAdmin, "id">, id?: number) => Promise<boolean>;
  remove: (id: number) => Promise<boolean>;
}

export const useStoreTurnoClassifications = create<IStoreTurnoClassifications>((set, get) => {
  const mutate = async (request: () => Promise<unknown>) => {
    if (get().isSaving || get().isLoading) return false;
    set({ isSaving: true, error: null });
    try {
      await request();
      await get().load();
      return true;
    } catch (error: unknown) {
      set({ error: getTurnoError(error) });
      return false;
    } finally {
      set({ isSaving: false });
    }
  };

  return {
    data: [],
    isLoading: false,
    isSaving: false,
    error: null,
    load: async () => {
      if (get().isLoading) return;
      set({ isLoading: true, error: null });
      try {
        set({ data: await fetchTurnoClassifications() });
      } catch (error: unknown) {
        set({ error: getTurnoError(error) });
      } finally {
        set({ isLoading: false });
      }
    },
    save: (values, id) => mutate(() => id === undefined
      ? createTurnoClassification(values)
      : updateTurnoClassification(id, { name: values.name, isActive: values.isActive })),
    remove: (id) => mutate(() => deleteTurnoClassification(id)),
  };
});
