import { useEffect, useRef } from "react";
import { ArrowRight, CheckCircle2, Ticket } from "lucide-react";
import Button from "@/components/common/Ui/Button";

interface TurnoAtrilTicketResultProps {
  kind: "issued" | "active";
  ticketCode: string;
  headquarterName?: string;
  serviceName?: string;
  floorName?: string | null;
  onNext: () => void;
}

const TurnoAtrilTicketResult = ({
  kind,
  ticketCode,
  headquarterName,
  serviceName,
  floorName,
  onNext,
}: TurnoAtrilTicketResultProps) => {
  const heading = useRef<HTMLHeadingElement>(null);
  const isIssued = kind === "issued";
  const Icon = isIssued ? CheckCircle2 : Ticket;

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <section className="overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm dark:bg-gray-900 dark:border-gray-800">
      <div className="px-5 py-10 text-center sm:px-8 sm:py-12">
        <Icon
          className={`mx-auto h-12 w-12 ${
            isIssued
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-color dark:text-teal-300"
          }`}
          aria-hidden="true"
        />
        <h1
          ref={heading}
          tabIndex={-1}
          className="mt-4 text-2xl font-medium leading-tight tracking-tight outline-none sm:text-3xl"
        >
          {isIssued
            ? "Turno generado"
            : "El paciente ya tiene un turno activo"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-gray-400">
          {isIssued
            ? "Entrega este código al paciente."
            : "No se emitió un turno nuevo. El paciente debe usar el turno que ya tiene."}
        </p>
        <p
          role="status"
          className="mt-6 break-words text-5xl font-semibold tracking-[0.2em] text-slate-900 dark:text-white sm:text-6xl"
        >
          {ticketCode}
        </p>
        {headquarterName || serviceName || floorName ? (
          <div className="mt-5 space-y-1 text-sm text-slate-600 dark:text-gray-300">
            {headquarterName ? (
              <p className="font-medium">{headquarterName}</p>
            ) : null}
            {serviceName ? <p>{serviceName}</p> : null}
            {floorName ? (
              <p className="text-slate-500 dark:text-gray-400">{floorName}</p>
            ) : null}
          </div>
        ) : null}
        <Button
          type="button"
          size="lg"
          className="mt-8 min-h-12 w-full sm:w-auto"
          onClick={onNext}
          icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          iconPosition="right"
        >
          Siguiente paciente
        </Button>
      </div>
    </section>
  );
};

export default TurnoAtrilTicketResult;
