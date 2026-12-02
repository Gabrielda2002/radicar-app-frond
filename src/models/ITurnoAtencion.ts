import type {
  ITurnoClassification,
  ITurnoFloor,
  TurnoPriorityType,
  TurnoStatusType,
} from "./ITurnos";

export interface ITurnoAtencionModule {
  id: number;
  headquarterId: number;
  headquarterSlug: string | null;
  headquarterName: string;
  code: string;
  name: string;
  floorId: number | null;
  floor: FloorType | null;
  isAvailable: boolean;
}

export interface ITurnoAtencionService {
  id: number;
  name: string;
}

export interface ITurnoAtencionOptions {
  modules: ITurnoAtencionModule[];
  services: ITurnoAtencionService[];
  servicesByHeadquarter: {
    headquarterId: number;
    services: ITurnoAtencionService[];
  }[];
}

export interface ITurnoAtencionQueueItem {
  turnoId: number;
  ticketCode: string;
  patientName: string;
  serviceId: number;
  serviceName: string;
  classification: ITurnoClassification | null;
  priority: TurnoPriorityType;
  waitingMinutes: number;
}

export interface ITurnoAtencionClassificationCount {
  classification: ITurnoClassification | null;
  pendingCount: number;
}

export interface ITurnoAtencionCallHistory {
  turnoId: number;
  ticketCode: string;
  callCount: number;
  lastCalledAt: string;
}

export interface ITurnoAtencionActiveTurn {
  id: number;
  ticketCode: string;
  priority: TurnoPriorityType;
  status: TurnoStatusType;
  callCount: number;
  patient: { name: string; documentNumber?: string; phoneNumber?: string };
  service: { id: number; name: string };
  calledAt: string | null;
  startedAt: string | null;
}

type FloorType = {
  id: number;
  code: string;
  name: string;
};

export interface ITurnoAtencionState {
  hasActiveSession: boolean;
  session: {
    id: number;
    startedAt: string;
    modulo: {
      id: number;
      code: string;
      name: string;
      floorId: number | null;
      floor: FloorType | null;
    };
    services: ITurnoAtencionService[];
  } | null;
  activeTurn: ITurnoAtencionActiveTurn | null;
  pendingQueue: ITurnoAtencionQueueItem[];
  pendingQueueCount: number;
  pendingQueueByClassification: ITurnoAtencionClassificationCount[];
  callHistory: ITurnoAtencionCallHistory[];
}

type ActionTurnType = Pick<
  ITurnoAtencionActiveTurn,
  "id" | "ticketCode" | "status"
>;

export type TurnoAtencionActionResponseType = { message: string } & (
  | {
      action: "LLAMAR";
      turno:
        | (ActionTurnType &
            Pick<
              ITurnoAtencionActiveTurn,
              "priority" | "callCount" | "calledAt"
            > & {
              ticketToken: string;
              patientName: string;
              serviceName: string;
            })
        | null;
    }
  | { action: "RELLAMAR"; turno: ActionTurnType & { callCount: number } }
  | {
      action: "INICIAR";
      turno: ActionTurnType & {
        startedAt: string;
        patient: Required<ITurnoAtencionActiveTurn["patient"]>;
      };
    }
  | { action: "FINALIZAR"; turno: ActionTurnType & { finishedAt: string } }
  | {
      action: "TRANSFERIR";
      turno: ActionTurnType & {
        newServiceId: number;
        floor: ITurnoFloor | null;
      };
    }
  | { action: "NO_ASISTIO" | "CANCELAR"; turno: ActionTurnType }
);
