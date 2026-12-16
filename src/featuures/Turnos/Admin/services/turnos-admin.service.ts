import { api } from "@/utils/api-config";
import type {
  ITurnoSedeConfigAdmin,
  ITurnoSedeConfigInput,
  ITurnoModuloAdmin,
  ITurnoModuloInput,
  ITurnoModuloUpdate,
  ITurnoSedeServicios,
  ITurnoSedeClassifications,
  ITurnoSedeClassificationInput,
  ITurnoSedeClassificationsSaveResponse,
  ITurnoServiceAdmin,
  ITurnoFloorAdmin,
  ITurnoFloorOffer,
  TurnoFloorOfferInput,
  ITurnoClassificationAdmin,
} from "@/models/ITurnoAdmin";
import { getTurnoError } from "../../services/turnos.service";

export const TURNO_SERVICE_ENDPOINT = "turnos/admin/servicios";
const FLOOR_ENDPOINT = "/turnos/admin/pisos";
const CLASSIFICATION_ENDPOINT = "/turnos/admin/clasificaciones";

export const fetchTurnoFloors = async (headquarterId: number) =>
  (
    await api.get<ITurnoFloorAdmin[]>(FLOOR_ENDPOINT, {
      params: { headquarterId },
    })
  ).data;

export const saveTurnoFloor = (
  input: Omit<ITurnoFloorAdmin, "id">,
  id?: number,
) => {
  const { headquarterId, ...fields } = input;
  return id === undefined
    ? api.post(FLOOR_ENDPOINT, { headquarterId, ...fields })
    : api.put(`${FLOOR_ENDPOINT}/${id}`, fields);
};

export const deleteTurnoFloor = (id: number) =>
  api.delete(`${FLOOR_ENDPOINT}/${id}`);

export const fetchTurnoFloorOffers = async (id: number) =>
  (
    await api.get<{ services: ITurnoFloorOffer[] }>(
      `${FLOOR_ENDPOINT}/${id}/servicios`,
    )
  ).data.services;

export const saveTurnoFloorOffers = (
  id: number,
  services: TurnoFloorOfferInput[],
) => api.put(`${FLOOR_ENDPOINT}/${id}/servicios`, { services });

export const fetchTurnoClassifications = async () =>
  (await api.get<ITurnoClassificationAdmin[]>(CLASSIFICATION_ENDPOINT)).data;

export const createTurnoClassification = (
  input: Omit<ITurnoClassificationAdmin, "id">,
) => api.post(CLASSIFICATION_ENDPOINT, input);

export const updateTurnoClassification = (
  id: number,
  input: Partial<Pick<ITurnoClassificationAdmin, "name" | "isActive">>,
) => api.put(`${CLASSIFICATION_ENDPOINT}/${id}`, input);

export const deleteTurnoClassification = (id: number) =>
  api.delete(`${CLASSIFICATION_ENDPOINT}/${id}`);

export const fetchTurnoServices = async (): Promise<ITurnoServiceAdmin[]> => {
  const { data } = await api.get<ITurnoServiceAdmin[]>(
    `/${TURNO_SERVICE_ENDPOINT}`,
  );
  if (!Array.isArray(data)) {
    throw new Error("No se pudieron cargar los servicios de turnos.");
  }
  return data;
};

export const fetchTurnoSedesConfig = async (): Promise<
  ITurnoSedeConfigAdmin[]
> => {
  const { data } = await api.get<ITurnoSedeConfigAdmin[]>(
    "/turnos/admin/sedes-config",
  );
  if (!Array.isArray(data))
    throw new Error(
      "La información de las sedes no está disponible o tiene un formato incorrecto.",
    );
  return data;
};

export const saveTurnoSedeConfig = async (
  input: ITurnoSedeConfigInput,
): Promise<void> => {
  await api.post("/turnos/admin/sedes-config", input);
};

export const fetchTurnoModulos = async (
  headquarterId: number,
): Promise<ITurnoModuloAdmin[]> => {
  const { data } = await api.get<ITurnoModuloAdmin[]>("/turnos/admin/modulos", {
    params: { headquarterId },
  });
  if (!Array.isArray(data))
    throw new Error(
      "La información de los módulos tiene un formato incorrecto.",
    );
  return data;
};

export const createTurnoModulo = async (
  input: ITurnoModuloInput,
): Promise<void> => {
  await api.post("/turnos/admin/modulos", input);
};

export const updateTurnoModulo = async (
  id: number,
  input: ITurnoModuloUpdate,
): Promise<void> => {
  await api.put(`/turnos/admin/modulos/${id}`, input);
};

export { getTurnoError };

export const fetchTurnoSedeServicios = async (
  headquarterId: number,
): Promise<ITurnoSedeServicios> => {
  const { data } = await api.get<ITurnoSedeServicios>(
    `/turnos/admin/sedes/${headquarterId}/servicios`,
  );
  if (
    data.headquarterId !== headquarterId ||
    !Array.isArray(data.services) ||
    !Array.isArray(data.assignedServiceIds)
  )
    throw new Error(
      "La configuración de servicios tiene un formato incorrecto.",
    );
  return data;
};

export const saveTurnoSedeServicios = async (
  headquarterId: number,
  serviceIds: number[],
): Promise<number[]> => {
  const { data } = await api.put<{
    headquarterId: number;
    serviceIds: number[];
  }>(`/turnos/admin/sedes/${headquarterId}/servicios`, { serviceIds });
  if (data.headquarterId !== headquarterId || !Array.isArray(data.serviceIds))
    throw new Error(
      "No se recibió confirmación de los servicios guardados. Consulta nuevamente la sede.",
    );
  return data.serviceIds;
};

export const fetchTurnoSedeClassifications = async (
  headquarterId: number,
): Promise<ITurnoSedeClassifications> => {
  const { data } = await api.get<ITurnoSedeClassifications>(
    `/turnos/admin/sedes/${headquarterId}/clasificaciones`,
  );
  if (
    data.headquarterId !== headquarterId ||
    !Array.isArray(data.classifications) ||
    !Array.isArray(data.assignedClassificationIds)
  ) {
    throw new Error(
      "La configuración de clasificaciones tiene un formato incorrecto.",
    );
  }
  return data;
};

export const saveTurnoSedeClassifications = async (
  headquarterId: number,
  classifications: ITurnoSedeClassificationInput[],
): Promise<ITurnoSedeClassificationsSaveResponse> => {
  const { data } = await api.put<ITurnoSedeClassificationsSaveResponse>(
    `/turnos/admin/sedes/${headquarterId}/clasificaciones`,
    { classifications },
  );
  if (
    data.headquarterId !== headquarterId ||
    !Array.isArray(data.classifications)
  ) {
    throw new Error(
      "No se recibió confirmación de las clasificaciones guardadas. Consulta nuevamente la sede.",
    );
  }
  return data;
};
