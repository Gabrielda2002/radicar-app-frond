import { create } from "zustand";
import { FolderContents, IGlobalSearchResults, ISearchBreadcrumbItem, SearchSection } from "../Types/IFileManager";
import { api, createFolder, deleteItem, downloadFile, getFolderContent, renameItems, updateFolderIcon as updateFolderIconRequest, uploadFile } from "@/utils/api-config";
import { toast } from "react-toastify";
import { searchSgcItems } from "../Services/systemGC.service";

let latestSearchRequest = 0;

interface FileManagerState {
    currentFolderId: string | null;
    path: { id: string; name: string }[];
    contents: FolderContents | null;
    contentsError: string | null;
    isLoading: boolean;
    isDownloading: boolean;
    error: string | null;
    section: string | null;
    modalContents: FolderContents | null;
    modalLoading: boolean;
    modalError: string | null;
    searchResults: IGlobalSearchResults | null;
    isSearching: boolean;
    searchError: string | null;
    setSection: (section: string) => void;
    fetchContents: (folderId?: string) => Promise<void>;
    fetchModalContents: (section: string, folderId?: string) => Promise<void>;
    createNewFolder: (name: string, onSuccess?: () => void) => Promise<void>;
    uploadNewFile: (data: FormData, folderId: string | number, onSuccess?: () => void) => Promise<void>;
    deleteItemById: (id: string, type: "carpetas" | "archivo") => Promise<void>;
    downloadFileById: (id: string, fileName: string) => Promise<void>;
    navigateToFolder: (folderId: string, folderName: string) => void;
    navigateBackToFolder: (folderId: string) => void;
    renameItem: (id: string, newName: string | undefined, type: "carpetas" | "archivo", onSuccess?: () => void) => Promise<void>;
    updateFolderIcon: (id: string, icon: string | null, onSuccess?: () => void) => Promise<void>;
    moveItem: (itemId: number, newParentId: string, type: "carpetas" | "archivos", targetSection: string, onSuccess?: () => void) => Promise<void>;
    downloadFolderAsZip: (folderId: number, folderName?: string) => Promise<void>;
    searchGlobal: (query: string, signal?: AbortSignal) => Promise<void>;
    clearSearch: () => void;
    navigateToSearchTarget: (
        section: SearchSection,
        breadcrumb: ISearchBreadcrumbItem[],
        targetFolder: { id: string | number; name: string } | null
    ) => void;
}

const useFileManagerStore = create<FileManagerState>((set, get) => ({
    currentFolderId: null,
    path: [{ id: "", name: "Inicio"}],
    contents: null,
    contentsError: null,
    isLoading: false,
    isDownloading: false,
    error: null,
    section: "sgc",
    modalContents: null,
    modalLoading: false,
    modalError: null,
    searchResults: null,
    isSearching: false,
    searchError: null,

    setSection: (newSection: string) => {
        latestSearchRequest += 1;
        set({ 
            section: newSection,
            currentFolderId: null,
            path: [{ id: "", name: "Inicio" }],
            contents: null,
            error: null,
            searchResults: null,
            isSearching: false,
            searchError: null,
        });
        get().fetchContents();
    },


    fetchContents: async (folderId?: string) => {
        try {
            set({ isLoading: true, contentsError: null });

            const section = get().section || "sgc";

            const response = await getFolderContent(section, folderId);

            set({ contents: response.data, contentsError: null });

        } catch (error: any) {
            const errorMsg = error.response?.status === 500 
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message || "Error al cargar el contenido";
            set({ contentsError: errorMsg });
        } finally {
            set({ isLoading: false });
        }
    },

    fetchModalContents: async (section: string, folderId?: string) => {
        try {
            set({ modalLoading: true, modalError: null });

            const response = await getFolderContent(section, folderId);
            set({ modalContents: response.data });
        } catch (error: any) {
            const errorMsg = error.response?.status === 500
                ? "Error del servidor. Por favor, intente nuevamente más tarde."
                : error.response?.data?.message || "Error al cargar carpetas";
            set({ modalError: errorMsg });
        } finally {
            set({ modalLoading: false });
        }
    },

    createNewFolder: async (name: string, onSuccess?: () => void) => {
        try {
            set({ error: null });
            const section = get().section || "sgc";
            await createFolder(get().currentFolderId || null, name, section);
            await get().fetchContents(get().currentFolderId || undefined);
            onSuccess?.();
        } catch (error: any) {
            const errorMsg = error.response?.status === 500 
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message || "Error al crear la carpeta";
            set({ error: errorMsg });
        }
    },
    uploadNewFile: async (data: FormData, folderId: string | number, onSuccess?: () => void) => {
        try {
            set({ error: null });
            await uploadFile(data, folderId);
            await get().fetchContents(folderId?.toString() || undefined);
            onSuccess?.();
        } catch (error: any) {
            const errorMsg = error.response?.status === 500 
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message || "Error al subir el archivo";
            set({ error: errorMsg });
        }
    },
    deleteItemById: async (id: string, type: "carpetas" | "archivo") => {
        try {
            set({ error: null });
            await deleteItem(id, type);
            await get().fetchContents(get().currentFolderId || undefined);
            toast.success(
                type === "carpetas"
                    ? "Carpeta eliminada con éxito!"
                    : "Archivo eliminado con éxito!"
            );
        } catch (error: any) {
            const errorMsg = error.response?.status === 500 
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message || "Error al eliminar";
            set({ error: errorMsg });
        }
    },
    downloadFileById: async (id: string, fileName: string) => {
        try {
            
            const response = await downloadFile(id);

            const url = window.URL.createObjectURL(new Blob([response.data], { type: response.headers["content-type"]}));

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", fileName || `file_${id}`);
            document.body.appendChild(link);
            link.click();

            window.URL.revokeObjectURL(url);

        } catch (error: any) {
            const errorMsg = error.response.status === 500 
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message;
            set({ error: errorMsg });
        }
    },
    navigateToFolder: (folderId: string, folderName: string) => {
        set(state => ({
            currentFolderId: folderId,
            path: [...state.path, { id: folderId, name: folderName }]
        }));
        get().fetchContents(folderId);
    },
    
    navigateBackToFolder: (folderId: string) => {
        set(state => {
            const newPath = state.path.slice(
                0,
                state.path.findIndex((f) => f.id === folderId) + 1
            );
            return {
                currentFolderId: folderId,
                path: newPath
            };
        });
        get().fetchContents(folderId);
    },
    renameItem: async (id: string, newName: string | undefined, type: "carpetas" | "archivo", onSuccess?: () => void) => {
        try {
            set({ error: null });
            await renameItems(id, get().currentFolderId || null, newName, type);
            await get().fetchContents(get().currentFolderId || undefined);
            onSuccess?.();
        } catch (error: any) {
            const errorMsg = error.response?.status === 500
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message || "Error al renombrar el elemento";
            set({ error: errorMsg });
        }
    },

    updateFolderIcon: async (id: string, icon: string | null, onSuccess?: () => void) => {
        try {
            set({ error: null });
            await updateFolderIconRequest(id, icon);
            await get().fetchContents(get().currentFolderId || undefined);
            onSuccess?.();
        } catch (error: any) {
            const errorMsg = error.response?.status === 500
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message || "Error al actualizar el icono";
            set({ error: errorMsg });
        }
    },
    moveItem: async (itemId: number, newParentId: string, type: "carpetas" | "archivos", targetSection: string, onSuccess?: () => void) => {
        try {
            set({ error: null });
            
            await api.put(`/${type}/${itemId}/move`, { 
                newParentId,
                section: targetSection
            });

            await get().fetchContents(get().currentFolderId || undefined);
            onSuccess?.();
        } catch (error: any) {
            const errorMsg = error.response?.status === 500 
            ? "Error del servidor. Por favor, intente nuevamente más tarde."
            : error.response?.data?.message || "Error al mover el elemento";
            set({ error: errorMsg });
            toast.error(errorMsg);
            throw error;
        }
    },

    downloadFolderAsZip: async (folderId: number, folderName?: string) => {
        try {
            set({ isDownloading: true, error: null });

            const response = await api.get(`/carpetas/${folderId}/download`, {
                responseType: "blob"
            });

            const blob = new Blob([response.data], {
                type: response.headers["content-type"] || "application/zip"
            });

            if (blob.type && !blob.type.includes("zip") && blob.size < 1024) {
                const text = await blob.text();
                toast.error(text || "Error al generar el ZIP");
                return;
            }

            const contentDisposition = response.headers["content-disposition"];
            let filename = `${folderName || `folder_${folderId}`}.zip`;
            if (contentDisposition) {
                const match = contentDisposition.match(/filename\*?=(?:UTF-8'')?["']?([^;"']+)/i);
                if (match?.[1]) {
                    filename = decodeURIComponent(match[1]);
                }
            }

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast.success("Carpeta descargada con éxito!");
        } catch (error: any) {
            const errorMsg = error.response?.status === 500
                ? "Error del servidor. Por favor, intente nuevamente más tarde."
                : error.response?.data?.message || "Error al descargar la carpeta";
            set({ error: errorMsg });
            toast.error(errorMsg);
        } finally {
            set({ isDownloading: false });
        }
    },

    searchGlobal: async (query: string, signal?: AbortSignal) => {
        const normalizedQuery = query.trim();
        if (normalizedQuery.length < 2) {
            get().clearSearch();
            return;
        }

        const requestId = ++latestSearchRequest;
        set({ isSearching: true, searchError: null, searchResults: null });

        try {
            const searchResults = await searchSgcItems(normalizedQuery, signal);
            if (requestId === latestSearchRequest && !signal?.aborted) {
                set({ searchResults, searchError: null });
            }
        } catch (error: unknown) {
            if (requestId !== latestSearchRequest || signal?.aborted) return;

            const responseMessage = (error as { response?: { data?: { message?: string }; status?: number } })
                .response;
            const errorMessage = responseMessage?.status === 500
                ? "Error del servidor. Por favor, intenta nuevamente más tarde."
                : responseMessage?.data?.message || "No se pudo realizar la búsqueda. Intenta nuevamente.";
            set({ searchError: errorMessage });
        } finally {
            if (requestId === latestSearchRequest) {
                set({ isSearching: false });
            }
        }
    },

    clearSearch: () => {
        latestSearchRequest += 1;
        set({ searchResults: null, isSearching: false, searchError: null });
    },

    navigateToSearchTarget: (section, breadcrumb, targetFolder) => {
        const normalizedBreadcrumb = breadcrumb.map((item) => ({
            id: String(item.id),
            name: item.name,
        }));
        const normalizedTarget = targetFolder
            ? { id: String(targetFolder.id), name: targetFolder.name }
            : null;
        const folderId = normalizedTarget?.id ?? null;

        set({
            section,
            currentFolderId: folderId,
            path: [
                { id: "", name: "Inicio" },
                ...normalizedBreadcrumb,
                ...(normalizedTarget ? [normalizedTarget] : []),
            ],
            contents: null,
            contentsError: null,
            error: null,
        });
        get().fetchContents(folderId ?? undefined);
    },

}));

export default useFileManagerStore;
