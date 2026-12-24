const normalizeKey = (value: string): string =>
    value
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ");

const BADGE_BASE = "inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-lg";

export const getStatusColor = (status: string): string => {
    if (!status) return "";

    switch (normalizeKey(status)) {
        case "nuevo":
        case "new":
            return `${BADGE_BASE} bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300`;
        case "asignado":
        case "assigned":
            return `${BADGE_BASE} bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300`;
        case "en proceso":
        case "in progress":
            return `${BADGE_BASE} bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300`;
        case "en espera":
        case "on hold":
        case "waiting":
        case "pendiente":
            return `${BADGE_BASE} bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300`;
        case "escalado":
        case "escalated":
            return `${BADGE_BASE} bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300`;
        case "solucionado":
        case "solved":
        case "resolved":
            return `${BADGE_BASE} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300`;
        case "cerrado":
        case "closed":
            return `${BADGE_BASE} bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300`;
        case "cancelado":
        case "cancelled":
        case "canceled":
            return `${BADGE_BASE} bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300`;
        // Compatibilidad con estados legados / PQRSDF
        case "abierto":
            return `${BADGE_BASE} bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300`;
        case "en gestion":
            return `${BADGE_BASE} bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300`;
        default:
            return `${BADGE_BASE} bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300`;
    }
};

export const getPriorityColor = (priority: string): string => {
    if (!priority) return "";

    switch (normalizeKey(priority)) {
        case "baja":
        case "low":
            return `${BADGE_BASE} bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300`;
        case "media":
        case "medium":
            return `${BADGE_BASE} bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300`;
        case "alta":
        case "high":
            return `${BADGE_BASE} bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300`;
        case "critica":
        case "critical":
        case "urgente":
            return `${BADGE_BASE} font-semibold bg-rose-200 text-rose-900 ring-1 ring-inset ring-rose-400/60 dark:bg-rose-950/70 dark:text-rose-200 dark:ring-rose-500/50`;
        case "pendiente":
            return `${BADGE_BASE} bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300`;
        default:
            return `${BADGE_BASE} bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300`;
    }
};