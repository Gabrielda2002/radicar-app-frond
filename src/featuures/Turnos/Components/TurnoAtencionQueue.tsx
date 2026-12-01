import { useState } from "react";
import { Clock3, PhoneCall, UserRound } from "lucide-react";
import Button from "@/components/common/Ui/Button";
import type { ITurnoAtencionState } from "@/models/ITurnoAtencion";
import { useFetchTurnoClassifications } from "../hooks/useFetchTurnoClassifications";

interface TurnoAtencionQueueProps {
  data: ITurnoAtencionState;
  headquarterSlug?: string | null;
  canCall: boolean;
  onCall: (turnoId: number) => void;
}

export const TurnoAtencionQueue = ({
  data, headquarterSlug, canCall, onCall,
}: TurnoAtencionQueueProps) => {
  const [selected, setSelected] = useState<string | null | undefined>(undefined);
  const catalog = useFetchTurnoClassifications(headquarterSlug);
  const groups = new Map<string | null, { name: string; pendingCount: number }>();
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
    <>
      <section className="overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="space-y-3 px-5 py-4 border-b border-slate-200 dark:border-gray-700">
          <h2 className="font-bold text-slate-900 dark:text-white">Próximos turnos</h2>
          <div role="group" aria-label="Filtrar cola por clasificación" className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={filter === undefined ? "primary" : "outline"}
              aria-pressed={filter === undefined}
              onClick={() => setSelected(undefined)}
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
              >
                {name} ({pendingCount})
              </Button>
            ))}
          </div>
        </div>
        {queue.length ? (
          <ol className="divide-y divide-slate-100 dark:divide-gray-700">
            {queue.map((turn) => (
              <li key={turn.turnoId} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4">
                <span className="font-mono text-lg font-bold">{turn.ticketCode}</span>
                <div className="flex-1 min-w-40 text-sm">
                  <p className="flex items-center gap-2 font-medium">
                    <UserRound className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {turn.patientName}
                  </p>
                  <p>{turn.serviceName} · {turn.classification?.name ?? "Sin clasificación"}</p>
                </div>
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <Clock3 className="h-4 w-4" aria-hidden="true" />
                  {turn.waitingMinutes} min · {turn.priority === "PRIORITARIO" ? "Prioritario" : "General"}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!canCall}
                  aria-label={`Llamar turno ${turn.ticketCode}`}
                  icon={<PhoneCall className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => onCall(turn.turnoId)}
                >
                  Llamar
                </Button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-slate-500 dark:text-gray-400">
            {filter === undefined ? "No hay turnos pendientes para tus servicios." : "No hay pendientes en esta clasificación."}
          </p>
        )}
      </section>
      <section className="space-y-3 p-5 bg-white border border-slate-200 rounded-2xl dark:bg-gray-800 dark:border-gray-700">
        <h2 className="font-bold">Historial de llamados del módulo</h2>
        {data.callHistory.length ? (
          <ul className="divide-y divide-slate-100 dark:divide-gray-700">
            {data.callHistory.map(({ turnoId, ticketCode, callCount, lastCalledAt }) => (
              <li key={turnoId} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                <span className="font-mono font-bold">{ticketCode}</span>
                <span>{callCount} {callCount === 1 ? "llamado" : "llamados"}</span>
                <time dateTime={lastCalledAt}>
                  {new Date(lastCalledAt).toLocaleTimeString("es-CO", {
                    hour: "2-digit", minute: "2-digit", timeZone: "America/Bogota",
                  })}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500 dark:text-gray-400">Aún no hay llamados en este módulo durante el día.</p>
        )}
      </section>
    </>
  );
};
