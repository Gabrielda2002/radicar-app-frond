import { api } from "@/utils/api-config";
import type {
  ITurnoAtrilRequest,
  ITurnoAtrilState,
  TurnoAtrilStatusType,
} from "@/models/ITurnosAtril";

const ATRIL_ENDPOINT = "/turnos/atril";
const STATUSES: TurnoAtrilStatusType[] = ["UNLINKED", "PENDING", "LINKED"];

const isValidHeadquarter = (
  headquarter: ITurnoAtrilState["headquarter"] | undefined,
): boolean => {
  if (headquarter === null) return true;
  if (!headquarter) return false;
  return (
    Number.isInteger(headquarter.id) &&
    typeof headquarter.name === "string" &&
    typeof headquarter.slug === "string"
  );
};

const isValidState = (state: ITurnoAtrilState | undefined): boolean => {
  if (!state) return false;
  return (
    STATUSES.includes(state.status) &&
    isValidHeadquarter(state.headquarter)
  );
};

export const fetchTurnoAtrilState = async (): Promise<ITurnoAtrilState> => {
  const { data } = await api.get<ITurnoAtrilState>(`${ATRIL_ENDPOINT}/estado`);
  if (!isValidState(data))
    throw new Error(
      "El estado del atril no está disponible o tiene un formato incorrecto.",
    );
  return data;
};

export const requestTurnoAtrilCode =
  async (): Promise<ITurnoAtrilRequest> => {
    const { data } = await api.post<ITurnoAtrilRequest>(
      `${ATRIL_ENDPOINT}/solicitar`,
      {},
    );
    if (
      !data ||
      typeof data.code !== "string" ||
      !data.code.trim() ||
      typeof data.expiresAt !== "string" ||
      typeof data.requestedAt !== "string"
    )
      throw new Error(
        "No se recibió el código de vinculación del atril. Intenta nuevamente.",
      );
    return data;
  };

export const pollTurnoAtrilApproval = async (
  code: string,
): Promise<ITurnoAtrilState> => {
  const { data } = await api.post<ITurnoAtrilState>(
    `${ATRIL_ENDPOINT}/espera-aprobacion`,
    { code },
  );
  if (!isValidState(data))
    throw new Error(
      "La respuesta de la vinculación tiene un formato incorrecto.",
    );
  return data;
};
