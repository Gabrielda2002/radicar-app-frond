import { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { Link2, MonitorSmartphone, RefreshCw } from "lucide-react";
import Button from "@/components/common/Ui/Button";
import Input from "@/components/common/Ui/Input";
import LoadingState from "@/components/common/LoadingState";
import ModalDefault from "@/components/common/Ui/ModalDefault";
import type { ITurnoAtrilApproveResponse } from "@/models/ITurnosAtril";
import { useStoreTurnoAtrilAdmin } from "../store/useStoreTurnoAtrilAdmin";

const formatDateTime = (value: string | null): string => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("es-CO", {
        dateStyle: "short",
        timeStyle: "short",
      });
};

const schema = Yup.object({
  code: Yup.string()
    .trim()
    .required("Ingresa el código que muestra la pantalla del atril."),
});

const TurnoAtrilSection = ({
  headquarterId,
  headquarterName,
}: {
  headquarterId: number;
  headquarterName: string;
}) => {
  const data = useStoreTurnoAtrilAdmin((state) => state.data);
  const hasLoaded = useStoreTurnoAtrilAdmin((state) => state.hasLoaded);
  const error = useStoreTurnoAtrilAdmin((state) => state.error);
  const mutationError = useStoreTurnoAtrilAdmin(
    (state) => state.mutationError,
  );
  const isLoading = useStoreTurnoAtrilAdmin((state) => state.isLoading);
  const isSaving = useStoreTurnoAtrilAdmin((state) => state.isSaving);
  const clearMutationError = useStoreTurnoAtrilAdmin(
    (state) => state.clearMutationError,
  );
  const load = useStoreTurnoAtrilAdmin((state) => state.load);
  const approve = useStoreTurnoAtrilAdmin((state) => state.approve);
  const unlink = useStoreTurnoAtrilAdmin((state) => state.unlink);
  const reset = useStoreTurnoAtrilAdmin((state) => state.reset);
  const requests = data.requests;
  const atrils = data.atrils;
  const atril = atrils.find(
    (item) => item.headquarterId === headquarterId,
  );
  const hasActiveLink = Boolean(atril && !atril.revokedAt);
  const [approval, setApproval] =
    useState<ITurnoAtrilApproveResponse | null>(null);
  const [isUnlinkOpen, setIsUnlinkOpen] = useState(false);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;
    void load();
    return () => {
      activeRef.current = false;
      reset();
    };
  }, [load, reset]);

  const formik = useFormik<{ code: string }>({
    initialValues: { code: "" },
    validationSchema: schema,
    onSubmit: async ({ code }, helpers) => {
      if (hasActiveLink || isSaving || isLoading) return;
      const result = await approve({
        code: code.trim().toUpperCase(),
        headquarterId,
      });
      if (!result || !activeRef.current) return;
      toast.success(result.message);
      setApproval(result);
      helpers.resetForm();
      await load();
    },
  });

  const openUnlink = () => {
    clearMutationError();
    setIsUnlinkOpen(true);
  };

  const handleUnlink = async () => {
    if (!atril || isSaving) return;
    const result = await unlink(headquarterId);
    if (!result || !activeRef.current) return;
    toast.success(result.message);
    setApproval(null);
    setIsUnlinkOpen(false);
    await load();
  };

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center gap-2">
        <MonitorSmartphone
          className="h-5 w-5 text-color dark:text-teal-300"
          aria-hidden="true"
        />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Atril de turnos · {headquarterName}
        </h3>
      </div>
      <p className="text-sm text-slate-600 dark:text-gray-300">
        Vincula el equipo fijo que emite turnos en esta sede. El atril no
        solicita geolocalización y su credencial se emite una sola vez por
        vinculación.
      </p>

      {error ? (
        <div
          role="alert"
          className="space-y-2 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
        >
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={() => void load()}
          >
            Reintentar consulta
          </Button>
        </div>
      ) : null}

      {!hasLoaded && !error ? (
        <LoadingState
          variant="section"
          label="Consultando la vinculación del atril…"
        />
      ) : null}

      {approval ? (
        <div
          role="status"
          className="space-y-1 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <p className="font-semibold">Atril vinculado a {headquarterName}</p>
          <p>
            IP registrada:{" "}
            <span className="font-mono">{approval.ipAddress}</span>
          </p>
          <p>Vinculado: {formatDateTime(approval.linkedAt)}</p>
        </div>
      ) : null}

      {hasLoaded || error ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-gray-700">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {atril
                    ? atril.revokedAt
                      ? "Atril desvinculado"
                      : atril.isLinked
                        ? "Atril vinculado"
                        : "Vinculación aprobada"
                    : "Sin atril vinculado"}
                </p>
                {atril ? (
                  <dl className="mt-2 grid gap-1 text-sm text-slate-600 dark:text-gray-300">
                    <div className="flex flex-wrap gap-2">
                      <dt className="font-medium text-slate-700 dark:text-gray-200">
                        IP:
                      </dt>
                      <dd className="font-mono">{atril.ipAddress}</dd>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <dt className="font-medium text-slate-700 dark:text-gray-200">
                        Vinculado:
                      </dt>
                      <dd>{formatDateTime(atril.linkedAt)}</dd>
                    </div>
                    {atril.revokedAt ? (
                      <div className="flex flex-wrap gap-2">
                        <dt className="font-medium text-slate-700 dark:text-gray-200">
                          Revocado:
                        </dt>
                        <dd>{formatDateTime(atril.revokedAt)}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : (
                  <p className="mt-1 text-sm text-slate-600 dark:text-gray-300">
                    Esta sede todavía no tiene un atril vinculado.
                  </p>
                )}
              </div>
              {hasActiveLink ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving || isLoading}
                  onClick={openUnlink}
                >
                  Desvincular atril
                </Button>
              ) : null}
            </div>
            {hasActiveLink && atril && !atril.isLinked ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-gray-400">
                La vinculación está aprobada. El atril recibirá la credencial
                cuando consulte el estado.
              </p>
            ) : null}
            {hasActiveLink ? (
              <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                Para aprobar otro atril, desvincula el actual. La credencial
                vigente quedará revocada.
              </p>
            ) : null}
          </div>

          {!hasActiveLink ? (
            <form
              onSubmit={formik.handleSubmit}
              className="space-y-4"
              noValidate
              aria-busy={isSaving}
            >
              <div>
                <h4 className="font-semibold">Aprobar vinculación</h4>
                <p className="mt-1 text-sm text-slate-600 dark:text-gray-300">
                  Escribe el código que muestra la pantalla del atril para
                  vincularlo a {headquarterName}.
                </p>
              </div>
              <Input
                label="Código del atril"
                name="code"
                required
                value={formik.values.code}
                maxLength={10}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={isSaving || isLoading}
                className="text-lg uppercase tracking-[0.2em]"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                touched={formik.touched.code}
                error={formik.errors.code}
              />
              {mutationError ? (
                <p
                  role="alert"
                  className="text-sm text-red-700 dark:text-red-300"
                >
                  {mutationError}
                </p>
              ) : null}
              <Button
                type="submit"
                isLoading={isSaving}
                disabled={isSaving || isLoading}
                icon={<Link2 className="h-4 w-4" aria-hidden="true" />}
              >
                Aprobar vinculación
              </Button>
            </form>
          ) : null}

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold">Solicitudes pendientes</h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isLoading}
                onClick={() => void load()}
                icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
              >
                Actualizar
              </Button>
            </div>
            <p className="text-xs text-slate-500 dark:text-gray-400">
              El código no se muestra en este listado. Léelo en la pantalla del
              atril y escríbelo en la aprobación.
            </p>
            {requests.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-gray-300">
                No hay solicitudes de atril pendientes.
              </p>
            ) : (
              <ul className="space-y-2">
                {requests.map((request) => (
                  <li
                    key={request.id}
                    className="rounded-xl border border-slate-200 p-3 text-sm dark:border-gray-700"
                  >
                    <p className="font-medium">
                      Equipo con IP{" "}
                      <span className="font-mono">{request.ipAddress}</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                      Solicitada: {formatDateTime(request.requestedAt)} ·
                      Expira: {formatDateTime(request.expiresAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}

      <ModalDefault
        isOpen={isUnlinkOpen}
        onClose={() => {
          if (!isSaving) {
            setIsUnlinkOpen(false);
            clearMutationError();
          }
        }}
        size="sm"
        title="Desvincular atril"
        submitText="Desvincular atril"
        showSubmitButton
        isSubmitting={isSaving}
        funtionClick={() => void handleUnlink()}
      >
        <div className="space-y-3 text-sm">
          <p>
            Se revocará la credencial del atril de {headquarterName}. El equipo
            dejará de emitir turnos hasta que se apruebe un código nuevo.
          </p>
          {atril ? (
            <p>
              IP registrada:{" "}
              <span className="font-mono">{atril.ipAddress}</span>
            </p>
          ) : null}
          {mutationError ? (
            <p role="alert" className="text-red-700 dark:text-red-300">
              {mutationError}
            </p>
          ) : null}
        </div>
      </ModalDefault>
    </section>
  );
};

export default TurnoAtrilSection;
