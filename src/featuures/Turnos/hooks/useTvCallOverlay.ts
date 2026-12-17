import { useEffect, useState } from "react";
import type { ITurnoTvItem } from "@/models/ITurnos";

const OVERLAY_DURATION_MS = 20_000;

const getTurnKey = (turn: ITurnoTvItem | null | undefined): string | null =>
  turn
    ? `${turn.turnoId}_${turn.callCount ?? 0}_${turn.calledAt ?? ""}`
    : null;

export const useTvCallOverlay = (turn: ITurnoTvItem | null | undefined) => {
  const key = getTurnKey(turn);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!key) return;

    const timer = window.setTimeout(
      () => setDismissedKey(key),
      OVERLAY_DURATION_MS,
    );

    return () => window.clearTimeout(timer);
  }, [key]);

  return key !== null && key !== dismissedKey;
};
