import { useEffect, useState } from "react";
import type { ITurnoClassification } from "@/models/ITurnos";
import { fetchTurnoConfig } from "../services/turnos.service";

export const useFetchTurnoClassifications = (slug?: string | null) => {
  const [catalog, setCatalog] = useState<{
    slug: string;
    classifications: ITurnoClassification[];
  } | null>(null);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    void fetchTurnoConfig(slug, controller.signal).then(
      ({ classifications }) => {
        if (!controller.signal.aborted) setCatalog({ slug, classifications });
      },
      () => {
        if (!controller.signal.aborted) setCatalog(null);
      },
    );
    return () => controller.abort();
  }, [slug]);

  return catalog && catalog.slug === slug ? catalog.classifications : [];
};
