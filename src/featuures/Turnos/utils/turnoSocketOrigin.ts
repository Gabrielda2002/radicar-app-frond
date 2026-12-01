export const getTurnoSocketOrigin = (): string => {
  const backendUrl = (import.meta.env.VITE_URL_BACKEND as string | undefined) || "";
  try {
    return new URL(backendUrl, window.location.origin).origin;
  } catch {
    return backendUrl.replace(/\/api\/v1\/?$/, "").replace(/\/+$/, "");
  }
};
