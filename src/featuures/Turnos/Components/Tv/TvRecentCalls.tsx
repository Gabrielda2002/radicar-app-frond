import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { formatRelativeTime } from "@/utils/formatRelativeTime";
import type { ITurnoTvRecentCall } from "@/models/ITurnos";

interface TvRecentCallsProps {
  calls: ITurnoTvRecentCall[];
}

export const TvRecentCalls = ({ calls }: TvRecentCallsProps) => {
  const [, refreshElapsedTime] = useState(0);
  const hasCalls = calls.length > 0;

  useEffect(() => {
    if (!hasCalls) return;
    const timer = window.setInterval(
      () => refreshElapsedTime((tick) => tick + 1),
      60_000,
    );
    return () => window.clearInterval(timer);
  }, [hasCalls]);

  return (
    <section
      aria-labelledby="recent-calls-title"
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-2.5 xl:rounded-3xl xl:p-3.5 2xl:p-5"
    >
      <h2
        id="recent-calls-title"
        className="flex shrink-0 items-center gap-1.5 border-b border-slate-800 pb-1.5 text-sm font-bold text-white xl:gap-2 xl:pb-2.5 xl:text-lg 2xl:pb-3 2xl:text-xl"
      >
        <History
          className="h-4 w-4 text-emerald-400 xl:h-5 xl:w-5"
          aria-hidden="true"
        />
        Últimos llamados
      </h2>
      {!hasCalls ? (
        <p className="pt-2 text-xs text-slate-300 xl:pt-3 xl:text-base">
          No hay llamados recientes
        </p>
      ) : (
        <ol className="mt-1.5 flex min-h-0 flex-1 flex-col gap-1 overflow-hidden xl:mt-2.5 xl:gap-1.5 2xl:mt-3 2xl:gap-2">
          {calls.slice(0, 5).map((call) => (
            <li
              key={`${call.ticketCode}-${call.calledAt}`}
              className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 rounded-lg border border-slate-800 bg-slate-950/60 px-2 py-1 xl:gap-x-3 xl:rounded-xl xl:px-3 xl:py-1.5 2xl:py-2"
            >
              <span className="font-mono text-base font-black leading-tight text-emerald-300 xl:text-xl 2xl:text-2xl">
                {call.ticketCode}
              </span>
              <div className="min-w-0">
                {call.patientDisplayName?.trim() ? (
                  <p className="truncate text-xs font-bold leading-tight text-white xl:text-sm 2xl:text-lg">
                    {call.patientDisplayName.trim()}
                  </p>
                ) : null}
                <p className="truncate text-[11px] font-medium leading-tight text-slate-200 xl:text-xs 2xl:text-base">
                  {call.moduloName?.trim() ||
                    (call.moduloCode
                      ? `Módulo ${call.moduloCode}`
                      : "Módulo no informado")}
                </p>
              </div>
              <time
                dateTime={call.calledAt}
                className="whitespace-nowrap text-right text-[11px] font-semibold tabular-nums text-slate-300 xl:text-xs 2xl:text-base"
              >
                {formatRelativeTime(call.calledAt)}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
