import type { ITurnoTvItem } from "@/models/ITurnos";
import { TvHighlightedTurn } from "./TvHighlightedTurn";

interface TvCallOverlayProps {
  turn: ITurnoTvItem;
}

const WAVE_DELAYS = ["0s", "0.8s", "1.6s"];

export const TvCallOverlay = ({ turn }: TvCallOverlayProps) => (
  <div
    role="alert"
    aria-live="assertive"
    className="fixed inset-0 z-50 grid place-items-center bg-slate-950/85 p-4 xl:p-6"
  >
    <div className="relative w-[min(92vw,72rem)]">
      {WAVE_DELAYS.map((delay) => (
        <span
          key={delay}
          aria-hidden="true"
          className="tv-call-wave pointer-events-none absolute inset-0 rounded-4xl border-4 border-emerald-400/50"
          style={{ animationDelay: delay }}
        />
      ))}

      <TvHighlightedTurn
        turn={turn}
        className="relative min-h-[60dvh] max-h-[88dvh] w-full"
      />
    </div>
  </div>
);
