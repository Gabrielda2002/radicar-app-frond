export interface ITurnoSedeConfigAdmin {
  id: number;
  headquarterId: number;
  headquarterName: string;
  slug: string;
  latitude: number;
  longitude: number;
  geoRadiusMeters: number;
  isEnabled: boolean;
  isFloorRoutingEnabled: boolean;
  averageServiceMinutes: number;
  updatedAt: string;
}

export interface ITurnoSedeConfigInput {
  headquarterId: number;
  slug: string;
  latitude: number;
  longitude: number;
  geoRadiusMeters: number;
  isEnabled: boolean;
  isFloorRoutingEnabled: boolean;
  averageServiceMinutes: number;
}

export interface ITurnoModuloAdmin {
  id: number;
  headquarterId: number;
  headquarterName?: string;
  code: string;
  name: string;
  isActive: boolean;
  floorId: number | null;
}

export interface ITurnoModuloInput {
  headquarterId: number;
  code: string;
  name: string;
  floorId?: number | null;
}

export interface ITurnoModuloUpdate {
  code?: string;
  name?: string;
  isActive?: boolean;
  floorId?: number | null;
}

export interface ITurnoFloorAdmin {
  id: number;
  headquarterId: number;
  code: string;
  name: string;
}

export interface ITurnoFloorOffer {
  serviceId: number;
  serviceName: string;
  opensAt: string | null;
  closesAt: string | null;
}

export type TurnoFloorOfferInput = Omit<ITurnoFloorOffer, "serviceName">;

export interface ITurnoClassificationAdmin {
  id: number;
  code: string;
  name: string;
  isActive: boolean;
}

export interface ITurnoSedeServicios {
  headquarterId: number;
  assignedServiceIds: number[];
  services: { id: number; name: string; isAssigned: boolean }[];
}

export interface ITurnoSedeClassificationItem {
  id: number;
  code: string;
  name: string;
  isAssigned: boolean;
  opensAt: string | null;
  closesAt: string | null;
}

export interface ITurnoSedeClassifications {
  headquarterId: number;
  assignedClassificationIds: number[];
  classifications: ITurnoSedeClassificationItem[];
}

export interface ITurnoSedeClassificationInput {
  classificationId: number;
  opensAt: string | null;
  closesAt: string | null;
}

export interface ITurnoSedeClassificationSavedItem {
  classificationId: number;
  code: string;
  name: string;
  opensAt: string | null;
  closesAt: string | null;
}

export interface ITurnoSedeClassificationsSaveResponse {
  message: string;
  headquarterId: number;
  classifications: ITurnoSedeClassificationSavedItem[];
}

export interface ITurnoServiceAdmin {
  id: number;
  name: string;
  code: string | null;
  ticketPrefix: string | null;
  status: boolean;
}
