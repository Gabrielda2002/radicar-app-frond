export type SupportLevelCode = "N1" | "N2" | "N3";
export type SupportLevelInput = SupportLevelCode | 1 | 2 | 3 | string;

export type AnsStatusLabel =
  | "Cumplido"
  | "En curso"
  | "En riesgo"
  | "Vencido"
  | "Pausado";

export interface SupportLevelBadgeMeta {
  code: SupportLevelCode | string;
  label: string;
  title: string;
  className: string;
}

export interface AnsStatusChipMeta {
  label: AnsStatusLabel | string;
  className: string;
  dotClassName: string;
}

const normalizeKey = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

const LEVEL_BADGE_BASE =
  "inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-md border";

const ANS_CHIP_BASE =
  "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border";

/**
 * Normaliza un nivel de soporte (1, 2, 3, "N1", "N2", "N3", "Nivel 1", etc.)
 * y devuelve su metadata visual para Modo Claro y Modo Oscuro.
 */
export const getSupportLevelBadge = (
  level: SupportLevelInput
): SupportLevelBadgeMeta => {
  const normalized = normalizeKey(String(level ?? ""));

  switch (normalized) {
    case "1":
    case "n1":
    case "nivel 1":
      return {
        code: "N1",
        label: "N1",
        title: "Nivel 1 - Soporte inicial",
        className: `${LEVEL_BADGE_BASE} bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-300 dark:border-cyan-800/60`,
      };
    case "2":
    case "n2":
    case "nivel 2":
      return {
        code: "N2",
        label: "N2",
        title: "Nivel 2 - Soporte especializado",
        className: `${LEVEL_BADGE_BASE} bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-800/60`,
      };
    case "3":
    case "n3":
    case "nivel 3":
      return {
        code: "N3",
        label: "N3",
        title: "Nivel 3 - Soporte avanzado",
        className: `${LEVEL_BADGE_BASE} bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200 dark:bg-fuchsia-900/40 dark:text-fuchsia-300 dark:border-fuchsia-800/60`,
      };
    default: {
      const fallback = String(level ?? "").trim() || "-";
      return {
        code: fallback,
        label: fallback,
        title: `Nivel ${fallback}`,
        className: `${LEVEL_BADGE_BASE} bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700`,
      };
    }
  }
};

/**
 * Devuelve únicamente las clases Tailwind para el badge de nivel (N1, N2, N3).
 */
export const getSupportLevelColor = (level: SupportLevelInput): string =>
  getSupportLevelBadge(level).className;

/**
 * Devuelve la metadata visual (etiqueta, clases de chip y punto indicador)
 * para los 5 estados de ANS: Cumplido, En curso, En riesgo, Vencido y Pausado.
 */
export const getAnsStatusChip = (status: string): AnsStatusChipMeta => {
  const normalized = normalizeKey(status ?? "");

  switch (normalized) {
    case "cumplido":
    case "met":
    case "compliant":
      return {
        label: "Cumplido",
        className: `${ANS_CHIP_BASE} bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800/60`,
        dotClassName: "bg-emerald-500 dark:bg-emerald-400",
      };
    case "en curso":
    case "in progress":
    case "on track":
    case "active":
      return {
        label: "En curso",
        className: `${ANS_CHIP_BASE} bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800/60`,
        dotClassName: "bg-blue-500 dark:bg-blue-400",
      };
    case "en riesgo":
    case "at risk":
    case "warning":
      return {
        label: "En riesgo",
        className: `${ANS_CHIP_BASE} bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800/60`,
        dotClassName: "bg-amber-500 dark:bg-amber-400",
      };
    case "vencido":
    case "breached":
    case "overdue":
    case "expired":
      return {
        label: "Vencido",
        className: `${ANS_CHIP_BASE} bg-red-100 text-red-800 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-800/60`,
        dotClassName: "bg-red-500 dark:bg-red-400",
      };
    case "pausado":
    case "paused":
    case "on hold":
      return {
        label: "Pausado",
        className: `${ANS_CHIP_BASE} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700`,
        dotClassName: "bg-slate-400 dark:bg-slate-500",
      };
    default:
      return {
        label: status?.trim() || "Sin ANS",
        className: `${ANS_CHIP_BASE} bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700`,
        dotClassName: "bg-gray-400 dark:bg-gray-500",
      };
  }
};

/**
 * Devuelve únicamente las clases Tailwind para el chip de estado ANS.
 */
export const getAnsStatusColor = (status: string): string =>
  getAnsStatusChip(status).className;
