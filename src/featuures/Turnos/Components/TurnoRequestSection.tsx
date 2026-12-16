import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, MapPin } from "lucide-react";
import Button from "@/components/common/Ui/Button";
import type { ITurnoSedeConfig } from "@/models/ITurnos";
import TurnoNotice from "./TurnoNotice";
import TurnoIdentityFields from "./TurnoIdentityFields";
import TurnoDetailsFields from "./TurnoDetailsFields";
import TurnoClassificationSelection from "./TurnoClassificationSelection";
import TurnoServiceSelection from "./TurnoServiceSelection";
import TurnoPrioritySelection from "./TurnoPrioritySelection";
import TurnoRequestSummary from "./TurnoRequestSummary";
import TurnoAtrilTicketResult from "./TurnoAtrilTicketResult";
import { useTurnoRequestForm } from "../hooks/useTurnoRequestForm";
import { useStoreTurnoRequest } from "../store/useStoreTurnoRequest";

const steps = [
  "Identificación",
  "Tus datos",
  "Clasificación",
  "Servicio",
  "Prioridad",
  "Confirmación",
];
const titles = [
  "Ingresa tu documento.",
  "Completa tus datos.",
  "¿Qué trámite vas a realizar?",
  "¿Qué servicio necesitas?",
  "¿Cuál de estas condiciones aplica para usted?",
  "Revisa tu solicitud.",
];

interface TurnoRequestSectionProps {
  slug: string;
  config: ITurnoSedeConfig;
  mode?: "public" | "atril";
  onCredentialLost?: () => void;
}

const TurnoRequestSection = ({
  slug,
  config,
  mode = "public",
  onCredentialLost,
}: TurnoRequestSectionProps) => {
  const {
    formik,
    step,
    requiresServiceSelection,
    goBack,
    goToClassification,
    goToService,
    goToPriority,
    isLocating,
    locationError,
    submitWithoutLocation,
    clearVerification,
    activeTicket,
    issuedTicket,
    isAtril,
    nextPatient,
  } = useTurnoRequestForm(slug, config, { mode, onCredentialLost });
  const error = useStoreTurnoRequest((state) => state.error);
  const isLoading = useStoreTurnoRequest((state) => state.isLoading);
  const load = useStoreTurnoRequest((state) => state.load);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = formik.isSubmitting || isLoading;
  const selectableClassifications =
    config.services.length === 0
      ? config.classifications.filter(
          ({ requiresServiceSelection: requiresService }) =>
            requiresService === false,
        )
      : config.classifications;
  const unavailable =
    (config.services.length === 0 && selectableClassifications.length === 0) ||
    config.documentTypes.length === 0 ||
    config.classifications.length === 0;
  const showServiceStep =
    config.services.length > 0 && requiresServiceSelection;
  const visibleSteps = steps
    .map((label, index) => ({ label, index }))
    .filter(({ index }) => showServiceStep || index !== 3);
  const currentVisibleStep = visibleSteps.findIndex(
    ({ index }) => index === step,
  );
  const atrilResult = isAtril
    ? issuedTicket
      ? {
          kind: "issued" as const,
          ticketCode: issuedTicket.ticketCode,
          headquarterName: issuedTicket.headquarter.name,
          serviceName: issuedTicket.service.name,
          floorName: issuedTicket.floor?.name ?? null,
        }
      : activeTicket
        ? {
            kind: "active" as const,
            ticketCode: activeTicket.ticketCode,
            headquarterName: activeTicket.headquarterName,
            serviceName: activeTicket.serviceName,
            floorName: activeTicket.floor?.name ?? null,
          }
        : null
    : null;
  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  return (
    <>
      <div className="flex items-start gap-2 mb-6 text-sm text-slate-500 dark:text-gray-400">
        <MapPin
          className="mt-0.5 h-4 w-4 shrink-0 text-color dark:text-teal-300"
          aria-hidden="true"
        />
        <div>
          <p className="font-medium text-slate-800 dark:text-gray-100">
            {config.headquarter.name}
          </p>
          <p className="mt-0.5 text-xs">{config.headquarter.address}</p>
        </div>
      </div>

      {atrilResult ? (
        <TurnoAtrilTicketResult {...atrilResult} onNext={nextPatient} />
      ) : (
        <section className="overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm dark:bg-gray-900 dark:border-gray-800">
          <ol
            aria-label="Pasos de la solicitud"
            className={`grid gap-1 px-3 py-5 border-b border-slate-100 sm:gap-2 sm:px-8 dark:border-gray-800 ${
              visibleSteps.length === 6 ? "grid-cols-6" : "grid-cols-5"
            }`}
          >
            {visibleSteps.map(({ label, index }, visibleIndex) => (
              <li
                key={label}
                aria-current={step === index ? "step" : undefined}
                className={`flex min-w-0 flex-col items-center gap-2 text-center text-[10px] leading-tight sm:text-xs ${step === index ? "font-semibold text-color dark:text-teal-300" : "text-slate-500 dark:text-gray-400"}`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs ${step >= index ? "text-white bg-color" : "bg-slate-100 dark:bg-gray-800"}`}
                >
                  {step > index ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    `0${visibleIndex + 1}`
                  )}
                </span>
                <span className="sr-only sm:not-sr-only">{label}</span>
              </li>
            ))}
          </ol>
          <div className="p-5 sm:p-8">
            <p
              className="mb-2 text-sm font-semibold text-color dark:text-teal-300"
              aria-live="polite"
            >
              Paso {currentVisibleStep + 1} de {visibleSteps.length} ·{" "}
              {steps[step]}
            </p>
            <h1
              ref={heading}
              tabIndex={-1}
              className="mb-5 text-3xl font-medium leading-tight tracking-tight outline-none sm:text-4xl"
            >
              {titles[step]}
            </h1>
            {unavailable ? (
              <div className="space-y-4">
                {error ? <TurnoNotice message={error} /> : null}
                <TurnoNotice
                  message={
                    config.classifications.length === 0
                      ? "En este momento no hay trámites disponibles en el horario de atención de esta sede. Intenta nuevamente dentro del horario habilitado o solicita orientación al personal de la sede."
                      : config.services.length === 0 &&
                          selectableClassifications.length === 0
                        ? "Esta sede no tiene servicios habilitados. No es posible emitir un nuevo turno. Solicita orientación al personal de la sede."
                        : "Esta sede no tiene opciones completas para emitir turnos. Solicita orientación al personal de la sede."
                  }
                />
                <Button
                  type="button"
                  className="min-h-12 min-w-12"
                  isLoading={busy}
                  onClick={() => void load(slug)}
                >
                  Actualizar opciones de la sede
                </Button>
              </div>
            ) : (
              <form onSubmit={formik.handleSubmit} noValidate aria-busy={busy}>
                <fieldset disabled={busy} className="min-w-0 space-y-6">
                  {step === 0 ? (
                    <TurnoIdentityFields
                      formik={formik}
                      onIdentityChange={clearVerification}
                      defaultKeyboardOpen={isAtril}
                    />
                  ) : step === 1 ? (
                    <TurnoDetailsFields
                      formik={formik}
                      documentTypes={config.documentTypes}
                    />
                  ) : step === 2 ? (
                    <TurnoClassificationSelection
                      formik={formik}
                      classifications={selectableClassifications}
                    />
                  ) : step === 3 && showServiceStep ? (
                    <TurnoServiceSelection
                      formik={formik}
                      services={config.services}
                    />
                  ) : step === 4 ? (
                    <TurnoPrioritySelection formik={formik} />
                  ) : (
                    <TurnoRequestSummary
                      values={formik.values}
                      config={config}
                      onEditClassification={goToClassification}
                      onEditService={goToService}
                      onEditPriority={goToPriority}
                      showGeolocationNotice={!isAtril}
                    />
                  )}
                  {error || locationError ? (
                    <TurnoNotice message={locationError || error || ""} />
                  ) : null}
                  {!isAtril && activeTicket ? (
                    <div
                      role="status"
                      className="p-4 text-sm bg-teal-50 rounded-xl dark:bg-teal-950/40"
                    >
                      <p>
                        Ya tienes el turno {activeTicket.ticketCode} en{" "}
                        {activeTicket.headquarterName}
                        {activeTicket.floor
                          ? ` · ${activeTicket.floor.name}`
                          : ""}
                        .
                      </p>
                      <Link
                        className="mt-2 inline-block font-semibold underline"
                        to={`/turnos/ticket/${encodeURIComponent(activeTicket.ticketToken)}`}
                      >
                        Abrir mi turno activo
                      </Link>
                    </div>
                  ) : null}
                  {error && !isAtril ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-12 min-w-12"
                      onClick={() => void load(slug)}
                    >
                      Actualizar opciones de la sede
                    </Button>
                  ) : null}
                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                    {step > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={goBack}
                        icon={<ArrowLeft className="h-4 w-4" />}
                      >
                        Volver
                      </Button>
                    ) : (
                      <span />
                    )}
                    <Button
                      type="submit"
                      disabled={Boolean(activeTicket)}
                      size="lg"
                      isLoading={busy}
                      icon={<ArrowRight className="h-4 w-4" />}
                      iconPosition="right"
                    >
                      {isLocating
                        ? "Obteniendo ubicación…"
                        : busy
                          ? "Procesando…"
                          : step === 5
                            ? "Solicitar mi turno"
                            : step === 4
                              ? "Revisar solicitud"
                              : "Continuar"}
                    </Button>
                  </div>
                  {import.meta.env.DEV &&
                  !isAtril &&
                  step === 5 &&
                  !activeTicket ? (
                    <Button
                      type="button"
                      variant="outline"
                      fullWidth
                      onClick={submitWithoutLocation}
                      className="text-amber-800 border-amber-200 dark:text-amber-200"
                    >
                      <span className="text-xs">
                        Desarrollo · Omitir validación de ubicación
                      </span>
                    </Button>
                  ) : null}
                </fieldset>
              </form>
            )}
          </div>
        </section>
      )}

      <p className="mt-5 text-center text-xs leading-relaxed text-slate-500 dark:text-gray-400">
        No necesitas crear una cuenta ni imprimir tu turno.
      </p>
    </>
  );
};

export default TurnoRequestSection;
