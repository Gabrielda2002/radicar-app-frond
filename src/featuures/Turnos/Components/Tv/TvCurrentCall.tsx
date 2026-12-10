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
      className="shrink-0 rounded-3xl border-2 border-emerald-500/80 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-4 shadow-lg shadow-emerald-950/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-950/80 px-3 py-1 text-[0.65rem] font-black uppercase tracking-wider text-emerald-300">
          <BellRing className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
          Turno llamado
        </span>
        <time
          dateTime={turn.calledAt}
          className="whitespace-nowrap text-xs font-semibold tabular-nums text-slate-400"
        >
          {formatRelativeTime(turn.calledAt ?? null)}
        </time>
      </div>

      <p className="mt-2 font-mono text-5xl font-black tracking-wider text-emerald-400">
        {turn.ticketCode}
      </p>

      {patientDisplayName ? (
        <p className="mt-1 truncate text-xl font-bold text-white">
          {patientDisplayName}
        </p>
      ) : null}

      <p className="mt-1 truncate text-base font-medium text-slate-300">
        {destination}
      </p>
    </section>
  );
};
