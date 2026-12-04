export type TurnoAtrilStatusType = "UNLINKED" | "PENDING" | "LINKED";

export interface ITurnoAtrilHeadquarter {
  id: number;
  name: string;
  slug: string;
}

export interface ITurnoAtrilState {
  status: TurnoAtrilStatusType;
  headquarter: ITurnoAtrilHeadquarter | null;
}

export interface ITurnoAtrilRequest {
  code: string;
  expiresAt: string;
  requestedAt: string;
}

export interface ITurnoAtrilAdminRequest {
  id: number;
  ipAddress: string;
  requestedAt: string;
  expiresAt: string;
}

export interface ITurnoAtrilAdminItem {
  headquarterId: number;
  headquarterName: string;
  isLinked: boolean;
  ipAddress: string;
  linkedAt: string | null;
  revokedAt: string | null;
  approvedByUserId: number;
}

export interface ITurnoAtrilApproveInput {
  code: string;
  headquarterId: number;
}

export interface ITurnoAtrilApproveResponse {
  message: string;
  headquarterId: number;
  ipAddress: string;
  linkedAt: string;
}

export interface ITurnoAtrilUnlinkResponse {
  message: string;
  headquarterId: number;
  revokedAt: string;
}
