import { create } from "zustand";
import type { ITurnoFloorAdmin, ITurnoFloorOffer, TurnoFloorOfferInput } from "@/models/ITurnoAdmin";
import {
  deleteTurnoFloor, fetchTurnoFloorOffers, fetchTurnoFloors, getTurnoError,
  saveTurnoFloor, saveTurnoFloorOffers,
} from "../services/turnos-admin.service";

interface ITurnoFloorResource<T> {
  data?: T[];
  isLoading?: boolean;
  isSaving?: boolean;
  error?: string | null;
}

interface IStoreTurnoFloors {
  floors: Record<number, ITurnoFloorResource<ITurnoFloorAdmin>>;
  offers: Record<number, ITurnoFloorResource<ITurnoFloorOffer>>;
  loadFloors: (headquarterId: number) => Promise<void>;
  loadOffers: (floorId: number) => Promise<void>;
  saveFloor: (values: Omit<ITurnoFloorAdmin, "id">, id?: number) => Promise<boolean>;
  removeFloor: (headquarterId: number, id: number) => Promise<boolean>;
  saveOffers: (floorId: number, offers: TurnoFloorOfferInput[]) => Promise<boolean>;
}

export const useStoreTurnoFloors = create<IStoreTurnoFloors>((set, get) => {
  const setFloor = (id: number, patch: ITurnoFloorResource<ITurnoFloorAdmin>) =>
    set(({ floors }) => ({ floors: { ...floors, [id]: { ...floors[id], ...patch } } }));
  const setOffers = (id: number, patch: ITurnoFloorResource<ITurnoFloorOffer>) =>
    set(({ offers }) => ({ offers: { ...offers, [id]: { ...offers[id], ...patch } } }));
  const offersRequests = new Map<number, number>();

  const mutateFloor = async (headquarterId: number, request: () => Promise<unknown>) => {
    if (get().floors[headquarterId]?.isSaving) return false;
    setFloor(headquarterId, { isSaving: true, error: null });
    try {
      await request();
      await get().loadFloors(headquarterId);
      return true;
    } catch (error: unknown) {
      setFloor(headquarterId, { error: getTurnoError(error) });
      return false;
    } finally {
      setFloor(headquarterId, { isSaving: false });
    }
  };

  return {
    floors: {},
    offers: {},
    loadFloors: async (id) => {
      if (get().floors[id]?.isLoading) return;
      setFloor(id, { isLoading: true, error: null });
      try {
        setFloor(id, { data: await fetchTurnoFloors(id) });
      } catch (error: unknown) {
        setFloor(id, { error: getTurnoError(error) });
      } finally {
        setFloor(id, { isLoading: false });
      }
    },
    loadOffers: async (id) => {
      const request = (offersRequests.get(id) ?? 0) + 1;
      offersRequests.set(id, request);
      setOffers(id, { isLoading: true, error: null });
      try {
        const data = await fetchTurnoFloorOffers(id);
        if (offersRequests.get(id) === request) setOffers(id, { data });
      } catch (error: unknown) {
        if (offersRequests.get(id) === request) setOffers(id, { data: undefined, error: getTurnoError(error) });
      } finally {
        if (offersRequests.get(id) === request) setOffers(id, { isLoading: false });
      }
    },
    saveFloor: (values, id) => mutateFloor(values.headquarterId, () => saveTurnoFloor(values, id)),
    removeFloor: (headquarterId, id) => mutateFloor(headquarterId, () => deleteTurnoFloor(id)),
    saveOffers: async (id, offers) => {
      if (get().offers[id]?.isSaving || get().offers[id]?.isLoading) return false;
      setOffers(id, { isSaving: true, error: null });
      try {
        await saveTurnoFloorOffers(id, offers);
        await get().loadOffers(id);
        return true;
      } catch (error: unknown) {
        setOffers(id, { error: getTurnoError(error) });
        return false;
      } finally {
        setOffers(id, { isSaving: false });
      }
    },
  };
});
