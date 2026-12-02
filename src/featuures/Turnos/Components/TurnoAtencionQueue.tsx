import { useState } from "react";
import { Clock3, PhoneCall, UserRound } from "lucide-react";
import Button from "@/components/common/Ui/Button";
import type { ITurnoAtencionState } from "@/models/ITurnoAtencion";
import { useFetchTurnoClassifications } from "../hooks/useFetchTurnoClassifications";

interface ClassificationGroup {
  code: string | null;
  name: string;
  pendingCount: number;
}

interface TurnoAtencionQueueProps {
  data: ITurnoAtencionState;
  headquarterSlug?: string | null;
  canCall: boolean;
  onCall: (turnoId: number) => void;
}

export const TurnoAtencionQueue = ({
  data,
  headquarterSlug,
  canCall,
  onCall,
}: TurnoAtencionQueueProps) => {
  const [selected, setSelected] = useState<string | null | undefined>(undefined);
  const catalog = useFetchTurnoClassifications(headquarterSlug);
  const groups = new Map<string | null, Omit<ClassificationGroup, "code">>();
  for (const { code, name } of catalog) {
    groups.set(code, { name, pendingCount: 0 });
  }
  for (const { classification, pendingCount } of data.pendingQueueByClassification) {
    groups.set(classification?.code ?? null, {
      name: classification?.name ?? "Sin clasificación",
      pendingCount,
    });
  }
  const filter = selected !== undefined && groups.has(selected) ? selected : undefined;
  const queue = filter === undefined
    ? data.pendingQueue
    : data.pendingQueue.filter((turn) => (turn.classification?.code ?? null) === filter);

  return (
    <section className="col-span-full flex min-h-0 flex-col overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm min-[1180px]:max-h-[44rem] dark:bg-gray-800 dark:border-gray-700">
      <div className="shrink-0 px-5 py-4 border-b border-slate-200 dark:border-gray-700">
        <div>
          <h2 className="font-bold text-slate-900 dark:text-white">
            Próximos turnos
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
            Seleccioná un turno para realizar un llamado manual.
          </p>
        </div>
      </div>
      {queue.length ? (
        <ol className="min-h-0 flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-gray-700">
          {queue.map((turn) => (
            <li
              key={turn.turnoId}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 px-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
            >
              <span className="font-mono text-lg font-bold text-slate-900 dark:text-white">
                {turn.ticketCode}
              </span>
              <div className="min-w-0 text-sm">
                <p className="flex items-center gap-2 font-semibold text-slate-800 dark:text-gray-100">
                  <UserRound
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">{turn.patientName}</span>
                </p>
                <p className="mt-1 leading-snug text-slate-600 dark:text-gray-300">
                  {turn.serviceName} ·{" "}
                  {turn.classification?.name ?? "Sin clasificación"}
                </p>
                <span className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-gray-400">
                  <Clock3 className="h-4 w-4" aria-hidden="true" />
                  {turn.waitingMinutes} min ·{" "}
                  {turn.priority === "PRIORITARIO"
                    ? "Prioritario"
                    : "General"}
                </span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!canCall}
                aria-label={`Llamar turno ${turn.ticketCode}`}
                icon={<PhoneCall className="h-4 w-4" aria-hidden="true" />}
                onClick={() => onCall(turn.turnoId)}
                className="col-span-2 justify-self-end sm:col-span-1"
              >
                Llamar
              </Button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="flex-1 px-5 py-8 text-center text-sm text-slate-500 dark:text-gray-400">
          {filter === undefined
            ? "No hay turnos pendientes para tus servicios."
            : "No hay pendientes en esta clasificación."}
        </p>
      )}
      <div
        role="group"
        aria-label="Filtrar cola por clasificación"
        className="shrink-0 flex flex-wrap gap-2 border-t border-slate-200 px-5 py-4 dark:border-gray-700"
      >
        <Button
          type="button"
          size="sm"
          variant={filter === undefined ? "primary" : "outline"}
          aria-pressed={filter === undefined}
          onClick={() => setSelected(undefined)}
          className="shrink-0 whitespace-nowrap"
        >
          Todas ({data.pendingQueueCount})
        </Button>
        {[...groups].map(([code, { name, pendingCount }]) => (
          <Button
            key={code ?? "unclassified"}
            type="button"
            size="sm"
            variant={filter === code ? "primary" : "outline"}
            aria-pressed={filter === code}
            onClick={() => setSelected(code)}
            className="shrink-0 whitespace-nowrap"
          >
            {name} ({pendingCount})
          </Button>
        ))}
      </div>
    </section>
  );
};

interface TurnoCallHistoryProps {
  callHistory: ITurnoAtencionState["callHistory"];
}

export const TurnoCallHistory = ({
  callHistory,
}: TurnoCallHistoryProps) => (
  <section className="space-y-3 p-5 bg-white border border-slate-200 rounded-2xl dark:bg-gray-800 dark:border-gray-700">
    <h2 className="font-bold text-slate-900 dark:text-white">
      Historial de llamados del módulo
    </h2>
    {callHistory.length ? (
      <ul className="grid max-h-64 grid-cols-1 gap-x-6 divide-y divide-slate-100 overflow-y-auto dark:divide-gray-700">
        {callHistory.map(({ turnoId, ticketCode, callCount, lastCalledAt }) => (
          <li
            key={turnoId}
            className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm border-b border-slate-100 last:border-b-0 md:last:border-b dark:border-gray-700"
          >
            <span className="font-mono font-bold">{ticketCode}</span>
            <span>
              {callCount} {callCount === 1 ? "llamado" : "llamados"}
            </span>
            <time dateTime={lastCalledAt}>
              {new Date(lastCalledAt).toLocaleTimeString("es-CO", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "America/Bogota",
              })}
            </time>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-slate-500 dark:text-gray-400">
        Aún no hay llamados en este módulo durante el día.
      </p>
    )}
  </section>
);
