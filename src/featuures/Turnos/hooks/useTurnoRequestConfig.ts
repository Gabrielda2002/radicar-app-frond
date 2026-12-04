import { useEffect } from "react";
import { useStoreTurnoRequest } from "../store/useStoreTurnoRequest";

export const useTurnoRequestConfig = (slug: string) => {
  const data = useStoreTurnoRequest((state) => state.data);
  const error = useStoreTurnoRequest((state) => state.error);
  const isLoading = useStoreTurnoRequest((state) => state.isLoading);
  const load = useStoreTurnoRequest((state) => state.load);
  const reset = useStoreTurnoRequest((state) => state.reset);
  const config = data.slug === slug ? data.config : null;

  useEffect(() => {
    void load(slug);
    return reset;
  }, [slug, load, reset]);

  return {
    config,
    error,
    isLoading,
    reload: () => void load(slug),
  };
};
