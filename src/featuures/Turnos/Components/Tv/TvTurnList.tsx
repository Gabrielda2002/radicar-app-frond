import { Users } from "lucide-react";
import type { ITurnoTvUpcomingItem } from "@/models/ITurnos";

interface TvTurnListProps {
  turns: ITurnoTvUpcomingItem[];
}

export const TvTurnList = ({ turns }: TvTurnListProps) => (
  <section
    aria-label="Próximos turnos"
    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-2.5 xl:rounded-3xl xl:px-4 xl:py-3 2xl:px-5 2xl:py-4"
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5 xl:gap-2">
        <Users
          className="h-4 w-4 text-sky-400 xl:h-5 xl:w-5"
          aria-hidden="true"
        />
        <h2 className="text-sm font-bold text-white xl:text-lg 2xl:text-xl">
          Próximos turnos
        </h2>
      </div>
      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300 xl:px-3 xl:py-1 xl:text-xs">
        {turns.length}
      </span>
    </div>

    {turns.length === 0 ? (
      <p className="mt-1.5 text-xs font-medium text-slate-300 xl:mt-2 xl:text-sm">
        No hay turnos próximos
      </p>
    ) : (
      <ol className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-5 xl:mt-2.5 xl:gap-2 2xl:mt-3">
        {turns.slice(0, 5).map((turn, index) => (
          <li
            key={turn.turnoId}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-2 py-1 xl:gap-3 xl:rounded-xl xl:px-3 xl:py-1.5 2xl:py-2"
          >
            <span className="text-xs font-bold tabular-nums text-slate-500 xl:text-sm">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="font-mono text-lg font-black tracking-wider text-white xl:text-2xl 2xl:text-3xl">
              {turn.ticketCode}
            </span>
          </li>
        ))}
      </ol>
    )}
  </section>
);
