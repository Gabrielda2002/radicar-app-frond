import { ITickets, ITicketsUser } from "@/featuures/HelpDesk/types/ITickets";
import { api } from "@/utils/api-config";
import { create } from "zustand";
import { DESK_CONFIG } from "../config/ConfigDesk";

interface UseTicketsStoreReturn {
    tickets: ITickets[];
    userTickets: ITicketsUser[];
    error: string | null;
    isLoading: boolean;
    fetchTickets: () => Promise<void>;
    createTicket: (data: Object, onSuccess?: () => void) => Promise<void>;
    fetchUserTickets: (userId: number) => Promise<void>;
}

const useTicketsStore = create<UseTicketsStoreReturn>((set) => ({
    tickets: [],
    userTickets: [],
    error: null,
    isLoading: false,

    fetchTickets: async () => {
        try {
            set({ isLoading: true, error: null });

            const response = await api.get(DESK_CONFIG.tableEndpoint);
            set({ tickets: response.data, error: null });
        } catch (error: any) {
            if (error?.response?.status === 404) {
                set({ tickets: [], error: null });
            } else if (error?.response?.status === 500) {
                set({ error: "Error del servidor. Por favor, inténtelo de nuevo más tarde." });
            } else {
                set({ error: error.response?.data?.message || "Error desconocido. Por favor, inténtelo de nuevo." });
            }
        } finally {
            set({ isLoading: false });
        }
    },

    createTicket: async (data, onSuccess) => {
        try {
            set({ isLoading: true, error: null });

            const response = await api.post(DESK_CONFIG.createEndpoint, data, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.status === 201 || response.status === 200) {
                onSuccess?.();
            }
        } catch (error: any) {
            if (error?.response?.status === 500) {
                set({ error: "Error del servidor. Por favor, inténtelo de nuevo más tarde." });
            } else {
                set({ error: error.response?.data?.message || "Error desconocido. Por favor, inténtelo de nuevo." });
            }
        } finally {
            set({ isLoading: false });
        }
    },

    fetchUserTickets: async (userId: number) => {
        try {
            set({ isLoading: true, error: null });

            const response = await api.get(`${DESK_CONFIG.userEndpoint}/${userId}`);
            set({ userTickets: response.data, error: null });
        } catch (error: any) {
            if (error?.response?.status === 404) {
                set({ userTickets: [], error: null });
            } else if (error?.response?.status === 500) {
                set({ error: "Error del servidor. Por favor, inténtalo de nuevo más tarde." });
            } else {
                set({ error: error.response?.data?.message || "Error al cargar los tickets" });
            }
        } finally {
            set({ isLoading: false });
        }
    },
}));

export default useTicketsStore;