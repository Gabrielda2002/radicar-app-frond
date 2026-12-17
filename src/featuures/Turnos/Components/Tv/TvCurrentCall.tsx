import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import type { ITurnoTvItem } from "@/models/ITurnos";
import { formatRelativeTime } from "@/utils/formatRelativeTime";

interface TvCurrentCallProps {
  turn: ITurnoTvItem;
}

export const TvCurrentCall = ({ turn }: TvCurrentCallProps) => {
  const [, refreshElapsedTime] = useState(0);
  const patientDisplayName = turn.patientDisplayName?.trim();
  const destination =
    turn.moduloName?.trim() ||
    (turn.moduloCode ? `Módulo ${turn.moduloCode}` : "Módulo no informado");

  useEffect(() => {
    const timer = window.setInterval(
      () => refreshElapsedTime((tick) => tick + 1),
      60_000,
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Turno llamado"
      className="shrink-0 rounded-2xl border-2 border-emerald-500/80 bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 p-2.5 shadow-lg shadow-emerald-950/40 xl:rounded-3xl xl:p-3.5 2xl:p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-950/80 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-300 xl:gap-2 xl:px-3 xl:py-1 xl:text-[0.65rem]">
          <BellRing
            className="h-3 w-3 animate-pulse xl:h-3.5 xl:w-3.5"
            aria-hidden="true"
          />
          Turno llamado
        </span>
        <time
          dateTime={turn.calledAt}
          className="whitespace-nowrap text-[11px] font-semibold tabular-nums text-slate-400 xl:text-xs"
        >
          {formatRelativeTime(turn.calledAt ?? null)}
        </time>
      </div>

      <p className="mt-1 font-mono text-3xl font-black leading-none tracking-wider text-emerald-400 xl:mt-1.5 xl:text-4xl 2xl:mt-2 2xl:text-5xl">
        {turn.ticketCode}
      </p>

      {patientDisplayName ? (
        <p className="mt-1 truncate text-sm font-bold leading-tight text-white xl:text-base 2xl:text-xl">
          {patientDisplayName}
        </p>
      ) : null}

      <p className="mt-0.5 truncate text-xs font-medium leading-tight text-slate-300 xl:mt-1 xl:text-sm 2xl:text-base">
        {destination}
      </p>
    </section>
  );
};
