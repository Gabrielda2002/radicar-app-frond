import clsx from "clsx";
import { BellRing } from "lucide-react";
import type { ITurnoTvItem } from "@/models/ITurnos";

interface TvHighlightedTurnProps {
  turn: ITurnoTvItem;
  className?: string;
}

export const TvHighlightedTurn = ({
  turn,
  className,
}: TvHighlightedTurnProps) => {
  const patientDisplayName = turn.patientDisplayName?.trim();
  const destination =
    turn.moduloName?.trim() ||
    (turn.moduloCode ? `Módulo ${turn.moduloCode}` : "Módulo no informado");

  return (
    <section
      aria-label="Último turno llamado"
      className={clsx(
        "relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border-2 border-emerald-500/80 bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 p-4 shadow-2xl shadow-emerald-950/40 md:p-5 xl:p-7 2xl:p-8",
        className,
      )}
    >
      {/* Glow pulsante de fondo */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl animate-pulse"
        aria-hidden="true"
      />

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-950/80 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-300 xl:px-4 xl:py-1.5 xl:text-sm">
          <BellRing
            className="h-3.5 w-3.5 animate-bounce text-emerald-400 xl:h-4 xl:w-4"
            aria-hidden="true"
          />
          <span>Último llamado</span>
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 xl:text-sm">
          Esté atento a su llamado
        </span>
      </div>

      <div className="my-3 text-center xl:my-6">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 xl:text-sm">
          Código de Turno
        </p>
        <p className="font-mono text-6xl font-black leading-none tracking-widest text-emerald-400 drop-shadow-md md:text-7xl xl:text-8xl 2xl:text-9xl">
          {turn.ticketCode}
        </p>
        {patientDisplayName ? (
          <p className="mt-2 truncate text-xl font-bold text-white md:text-2xl xl:text-3xl 2xl:text-4xl">
            {patientDisplayName}
          </p>
        ) : null}
      </div>

      <p className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-center text-base font-semibold text-slate-300 xl:p-5 xl:text-xl">
        {destination}
      </p>
    </section>
  );
};
