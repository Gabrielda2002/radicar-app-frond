import { api } from "@/utils/api-config";
import { IGlobalSearchResults } from "../Types/IFileManager";

export const searchSgcItems = async (
  query: string,
  signal?: AbortSignal
): Promise<IGlobalSearchResults> => {
  const response = await api.get<IGlobalSearchResults>("/sistema-calidad/search", {
    params: { q: query.trim() },
    signal,
  });

  return response.data;
};

export const getSecureFileViewUrl = async (
  fileId: string,
  type: "files" | "soporte" = "files"
): Promise<string> => {
  const endpoints = type === "soporte"
    ? { generate: "soportes", secure: "secure-soporte" }
    : { generate: "files", secure: "secure-file" };
  const { data } = await api.post(`/${endpoints.generate}/${fileId}/access-token?action=VIEW`);
  return `${import.meta.env.VITE_URL_BACKEND}/api/v1/${endpoints.secure}/${data.token}`;
};
