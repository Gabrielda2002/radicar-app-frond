export type TurnoPriorityType = "GENERAL" | "PRIORITARIO";
export type TurnoPriorityConditionType =
  | "ADULTO_MAYOR"
  | "GESTANTE"
  | "DISCAPACIDAD"
  | "NINO_EN_BRAZOS"
  | "NINGUNA";
export type TurnoStatusType =
  | "PENDIENTE"
  | "LLAMADO"
  | "EN_ATENCION"
  | "FINALIZADO"
  | "NO_ASISTIO"
  | "CANCELADO"
  | "TRANSFERIDO";

export interface ITurnoOption {
  id: number;
  name: string;
}

export interface ITurnoClassification {
  code: string;
  name: string;
  requiresServiceSelection?: boolean;
}

export interface ITurnoFloor extends ITurnoOption {
  code: string;
}

export interface ITurnoSedeConfig {
  headquarter: ITurnoOption & { slug: string; address: string };
  geo: { latitude: number; longitude: number; geoRadiusMeters: number };
  averageServiceMinutes: number;
  services: ITurnoOption[];
  documentTypes: ITurnoOption[];
  classifications: ITurnoClassification[];
}

export interface ITurnoIdentity {
  documentNumber: string;
}

export interface ITurnoPatient {
  id: number;
  fullName: string;
  documentNumber: string;
  documentTypeId: number;
  phoneNumber: string;
}

export interface ITurnoExistingTicket {
  ticketToken: string;
  ticketCode: string;
  status: TurnoStatusType;
  serviceName: string;
  headquarterName: string;
}

export interface ITurnoActiveTicket extends ITurnoExistingTicket {
  floor: ITurnoFloor | null;
}

export interface ITurnoVerification {
  exists: boolean;
  patient: ITurnoPatient | null;
  activeTurn: ITurnoExistingTicket | null;
}

export interface ITurnoRequest {
  slug: string;
  serviceId?: number;
  classification: string;
  documentNumber: string;
  documentTypeId: number;
  name: string;
  phoneNumber: string;
  priority: TurnoPriorityType;
  userLatitude?: number;
  userLongitude?: number;
  skipGeolocation?: boolean;
}

export interface ITurnoRequestForm {
  documentTypeId: string;
  documentNumber: string;
  name: string;
  phoneNumber: string;
  classification: string;
  serviceId: string;
  priorityCondition: TurnoPriorityConditionType | "";
}

export interface ITurnoCreatedTicket {
  token: string;
  ticketCode: string;
  priority: TurnoPriorityType;
  dailyNumber: number;
  classification: string | null;
  floor: ITurnoFloor | null;
  status: TurnoStatusType;
  aheadCount: number;
  estimatedWaitMinutes: number | null;
  queueEnteredAt: string;
  headquarter: ITurnoOption;
  service: ITurnoOption;
  createdAt: string;
}

export type TurnoIssueResultType =
  | { ticket: ITurnoCreatedTicket; activeTicket?: never }
  | {
      ticket?: never;
      activeTicket: ITurnoExistingTicket &
        Partial<Pick<ITurnoActiveTicket, "floor">>;
    };

export interface ITurnoTicket {
  ticketToken: string;
  ticketCode: string;
  status: TurnoStatusType;
  priority: TurnoPriorityType;
  classification: string | null;
  floor: ITurnoFloor | null;
  queueEnteredAt: string;
  dailyNumber: number;
  headquarter: ITurnoOption & { slug?: string };
  service: ITurnoOption;
  patient: { name: string; documentNumber: string };
  modulo: (ITurnoOption & { code: string }) | null;
  advisorName: string | null;
  aheadCount: number;
  estimatedWaitMinutes: number | null;
  callCount: number;
  calledAt: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  hasSurvey: boolean;
  createdAt: string;
}

export interface ITurnoTvItem {
  turnoId: number;
  ticketCode: string;
  patientDisplayName?: string | null;
  priority: TurnoPriorityType;
  status: TurnoStatusType;
  moduloCode?: string;
  moduloName?: string;
  announcementAudioUrl?: string | null;
  advisorName?: string | null;
  serviceName?: string;
  calledAt?: string;
  callCount?: number;
}

export interface ITurnoTvUpcomingItem {
  turnoId: number;
  ticketCode: string;
}

export interface ITurnoTvRecentCall {
  ticketCode: string;
  patientDisplayName?: string | null;
  moduloCode: string | null;
  moduloName: string | null;
  announcementAudioUrl?: string | null;
  calledAt: string;
}

export interface ITurnoTvState {
  headquarter: ITurnoOption & { slug: string };
  floor: ITurnoFloor | null;
  tvRoom: string;
  activeTurns: ITurnoTvItem[];
  upcomingTurns: ITurnoTvUpcomingItem[];
  recentCalls: ITurnoTvRecentCall[];
}
