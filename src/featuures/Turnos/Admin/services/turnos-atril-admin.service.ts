import { api } from "@/utils/api-config";
import type {
  ITurnoAtrilAdminItem,
  ITurnoAtrilAdminRequest,
  ITurnoAtrilApproveInput,
  ITurnoAtrilApproveResponse,
  ITurnoAtrilUnlinkResponse,
} from "@/models/ITurnosAtril";

const ATRIL_ADMIN_ENDPOINT = "/turnos/admin/atril";

const isValidAdminRequest = (
  request: ITurnoAtrilAdminRequest,
): boolean =>
  Number.isInteger(request.id) &&
  typeof request.ipAddress === "string" &&
  typeof request.requestedAt === "string" &&
  typeof request.expiresAt === "string";

const isValidAdminItem = (atril: ITurnoAtrilAdminItem): boolean =>
  Number.isInteger(atril.headquarterId) &&
  typeof atril.headquarterName === "string" &&
  typeof atril.isLinked === "boolean" &&
  typeof atril.ipAddress === "string" &&
  (atril.linkedAt === null || typeof atril.linkedAt === "string") &&
  (atril.revokedAt === null || typeof atril.revokedAt === "string");

export const fetchTurnoAtrilRequests = async (): Promise<
  ITurnoAtrilAdminRequest[]
> => {
  const { data } = await api.get<{ requests: ITurnoAtrilAdminRequest[] }>(
    `${ATRIL_ADMIN_ENDPOINT}/solicitudes`,
  );
  if (
    !data ||
    !Array.isArray(data.requests) ||
    !data.requests.every(isValidAdminRequest)
  )
    throw new Error(
      "Las solicitudes de atril tienen un formato incorrecto.",
    );
  return data.requests;
};

export const fetchTurnoAtriles = async (): Promise<ITurnoAtrilAdminItem[]> => {
  const { data } = await api.get<{ atrils: ITurnoAtrilAdminItem[] }>(
    ATRIL_ADMIN_ENDPOINT,
  );
  if (!data || !Array.isArray(data.atrils) || !data.atrils.every(isValidAdminItem))
    throw new Error("La vinculación de los atriles tiene un formato incorrecto.");
  return data.atrils;
};

export const approveTurnoAtril = async (
  input: ITurnoAtrilApproveInput,
): Promise<ITurnoAtrilApproveResponse> => {
  const { data } = await api.post<ITurnoAtrilApproveResponse>(
    `${ATRIL_ADMIN_ENDPOINT}/aprobar`,
    input,
  );
  if (
    !data ||
    typeof data.message !== "string" ||
    data.headquarterId !== input.headquarterId ||
    typeof data.ipAddress !== "string" ||
    typeof data.linkedAt !== "string"
  )
    throw new Error(
      "No se recibió la confirmación de la vinculación del atril.",
    );
  return data;
};

export const unlinkTurnoAtril = async (
  headquarterId: number,
): Promise<ITurnoAtrilUnlinkResponse> => {
  const { data } = await api.delete<ITurnoAtrilUnlinkResponse>(
    `${ATRIL_ADMIN_ENDPOINT}/${headquarterId}`,
  );
  if (
    !data ||
    typeof data.message !== "string" ||
    data.headquarterId !== headquarterId ||
    typeof data.revokedAt !== "string"
  )
    throw new Error(
      "No se recibió la confirmación de la desvinculación del atril.",
    );
  return data;
};
