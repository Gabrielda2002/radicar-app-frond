import axios from "axios";
import { api } from "@/utils/api-config";
import { useState } from "react";
import type { IPacientes } from "@/models/IPacientes";

type PatientPayload = Record<string, unknown>;

interface UsePatientMutationsReturn {
  loading: boolean;
  error: string | null;
  createPatient: (
    data: PatientPayload,
    onSuccess: (patient: IPacientes) => void,
  ) => Promise<void>;
  updatePatient: (
    data: PatientPayload,
    id: number,
    onSuccess: (patient: IPacientes) => void,
  ) => Promise<void>;
}

export const usePatientMutations = (): UsePatientMutationsReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPatient = async (
    data: PatientPayload,
    onSuccess: (patient: IPacientes) => void,
  ) => {
    try {
      setLoading(true);
      const response = await api.post<IPacientes>("/patient", data);

      if (response.status === 200 || response.status === 201) {
        setError(null);
        onSuccess(response.data);
      }
    } catch (error: unknown) {
      setError(getPatientErrorMessage(error, "crear"));
    } finally {
      setLoading(false);
    }
  };

  const updatePatient = async (
    data: PatientPayload,
    id: number,
    onSuccess: (patient: IPacientes) => void,
  ) => {
    try {
      setLoading(true);
      const response = await api.put<IPacientes>(`/table/patient/${id}`, data);

      if (response.status === 200 || response.status === 201) {
        setError(null);
        onSuccess(response.data);
      }
    } catch (error: unknown) {
      setError(getPatientErrorMessage(error, "actualizar"));
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, createPatient, updatePatient };
};

const getPatientErrorMessage = (error: unknown, action: string): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.status === 500) {
      return "Error del servidor, por favor intente mas tarde.";
    }

    return error.response?.data?.message || `Error al ${action} el paciente.`;
  }

  return `Error inesperado al ${action} el paciente.`;
};