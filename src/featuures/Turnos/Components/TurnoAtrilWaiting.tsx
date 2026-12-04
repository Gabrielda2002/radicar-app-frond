import { Link2, MonitorSmartphone } from "lucide-react";
import Button from "@/components/common/Ui/Button";
import LoadingState from "@/components/common/LoadingState";
import type { ITurnoAtrilRequest } from "@/models/ITurnosAtril";
import type { TurnoAtrilLinkStatus } from "../hooks/useTurnoAtrilLink";
import TurnoNotice from "./TurnoNotice";

interface TurnoAtrilWaitingProps {
  status: TurnoAtrilLinkStatus;
  request: ITurnoAtrilRequest | null;
  error: string | null;
  pollError: string | null;
  isRequesting: boolean;
  onRequestCode: () => void;
  onRetry: () => void;
}

const TurnoAtrilWaiting = ({
  status,
  request,
  error,
  pollError,
  isRequesting,
  onRequestCode,
  onRetry,
}: TurnoAtrilWaitingProps) => {
  const isWaiting = status === "waiting" && Boolean(request);
  const needsCode =
    status === "needs-code" || (status === "waiting" && !request);
  const isBlocked = status === "blocked";
  const isError = status === "error";

  return (
    <section className="space-y-5 p-5 bg-white border border-slate-200 rounded-2xl shadow-sm dark:bg-gray-900 dark:border-gray-800 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-color/10 text-color dark:bg-teal-950/40 dark:text-teal-300">
          <MonitorSmartphone className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold leading-tight">
            Vincular este atril
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400">
            Este equipo emitirá turnos de la sede.
          </p>
        </div>
      </div>

      {status === "requesting" ? (
        <LoadingState
          variant="section"
          label="Solicitando código de vinculación…"
        />
      ) : null}

      {isWaiting && request ? (
        <>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-gray-300">
            Muestra este código al administrador de la sede para que apruebe la
            vinculación.
          </p>
          <div
            role="status"
            className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center dark:border-gray-700 dark:bg-gray-950/40"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-gray-400">
              Código de vinculación
            </p>
            <p className="mt-2 break-words text-5xl font-semibold tracking-[0.3em] text-slate-900 dark:text-white">
              {request.code}
            </p>
          </div>
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 dark:text-gray-400">
            <span
              className="h-2 w-2 animate-pulse rounded-full bg-color motion-reduce:animate-none"
              aria-hidden="true"
            />
            Esperando aprobación del administrador…
          </p>
        </>
      ) : null}

      {isWaiting && pollError ? (
        <p
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
        >
          {pollError} Seguiremos consultando automáticamente.
        </p>
      ) : null}

      {needsCode ? (
        <div className="space-y-4">
          <TurnoNotice
            message={
              error ||
              "No hay un código de vinculación vigente. Genera uno nuevo."
            }
          />
          <Button
            type="button"
            className="min-h-12"
            isLoading={isRequesting}
            onClick={onRequestCode}
            icon={<Link2 className="h-4 w-4" aria-hidden="true" />}
          >
            Generar código nuevo
          </Button>
        </div>
      ) : null}

      {isBlocked ? (
        <div className="space-y-4">
          <TurnoNotice
            message={
              error ||
              "Este atril ya tiene una credencial emitida. Un administrador debe desvincularlo antes de vincularlo de nuevo."
            }
          />
          <Button
            type="button"
            variant="outline"
            className="min-h-12"
            onClick={onRetry}
          >
            Consultar nuevamente
          </Button>
        </div>
      ) : null}

      {isError ? (
        <div className="space-y-4">
          <TurnoNotice
            message={error || "No pudimos consultar la vinculación del atril."}
          />
          <Button
            type="button"
            variant="outline"
            className="min-h-12"
            onClick={onRetry}
          >
            Reintentar
          </Button>
        </div>
      ) : null}
    </section>
  );
};

export default TurnoAtrilWaiting;
