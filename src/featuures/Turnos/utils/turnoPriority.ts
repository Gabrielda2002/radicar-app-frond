import type {
  TurnoPriorityConditionType,
  TurnoPriorityType,
} from "@/models/ITurnos";

export interface ITurnoPriorityCondition {
  value: TurnoPriorityConditionType;
  label: string;
}

export const TURNO_PRIORITY_CONDITIONS: ITurnoPriorityCondition[] = [
  { value: "ADULTO_MAYOR", label: "Adulto mayor" },
  { value: "GESTANTE", label: "Gestante" },
  { value: "DISCAPACIDAD", label: "Discapacidad" },
  { value: "NINO_EN_BRAZOS", label: "Niño en brazos" },
  { value: "NINGUNA", label: "Ninguna" },
];

export const getTurnoPriority = (
  condition: TurnoPriorityConditionType,
): TurnoPriorityType =>
  condition === "NINGUNA" ? "GENERAL" : "PRIORITARIO";

export const getTurnoPriorityLabel = (
  condition: TurnoPriorityConditionType | "",
): string =>
  TURNO_PRIORITY_CONDITIONS.find((option) => option.value === condition)?.label ??
  "";
