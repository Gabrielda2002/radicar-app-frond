import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import Button from "@/components/common/Ui/Button";
import Input from "@/components/common/Ui/Input";
import ModalDefault from "@/components/common/Ui/ModalDefault";
import LoadingState from "@/components/common/LoadingState";
import { useStoreTurnoAdmin } from "../store/useStoreTurnoAdmin";

interface TurnoSedeServiciosSectionProps {
  headquarterId: number;
  headquarterName: string;
  canEdit: boolean;
  onServicesRemoved: () => void;
}

const TurnoSedeServiciosSection = ({
  headquarterId,
  headquarterName,
  canEdit,
  onServicesRemoved,
}: TurnoSedeServiciosSectionProps) => {
  const data = useStoreTurnoAdmin((s) => s.data.servicesBySede[headquarterId]);
  const isLoading = useStoreTurnoAdmin((s) => s.servicesLoading[headquarterId]);
  const isSaving = useStoreTurnoAdmin((s) => s.servicesSaving[headquarterId]);
  const error = useStoreTurnoAdmin((s) => s.servicesError[headquarterId]);
  const loadServices = useStoreTurnoAdmin((s) => s.loadServices);
  const saveServices = useStoreTurnoAdmin((s) => s.saveServices);
  const [pendingRemoval, setPendingRemoval] = useState<number[] | null>(null);
  useEffect(() => {
    void loadServices(headquarterId);
  }, [headquarterId, loadServices]);

  const persist = async (serviceIds: number[], removed: boolean) => {
    if (!canEdit) return;
    const result = await saveServices(headquarterId, serviceIds);
    if (result.ok) {
      if (removed) onServicesRemoved();
      toast.success("Servicios de la sede guardados.");
    } else {
      toast.error(result.message ?? "No se pudieron guardar los servicios.");
    }
  };

  const formik = useFormik<{ serviceIds: number[] }>({
    enableReinitialize: true,
    initialValues: { serviceIds: data?.assignedServiceIds ?? [] },
    validationSchema: Yup.object({
      serviceIds: Yup.array()
        .of(Yup.number().integer().positive().required())
        .required(),
    }),
    onSubmit: async ({ serviceIds }) => {
      if (!canEdit) return;
      if (data?.assignedServiceIds.some((id) => !serviceIds.includes(id))) {
        setPendingRemoval(serviceIds);
      } else {
        await persist(serviceIds, false);
      }
    },
  });
  const busy = isLoading || isSaving || formik.isSubmitting;
  const inactiveIds =
    data?.assignedServiceIds.filter(
      (id) => !data.services.some((service) => service.id === id),
    ) ?? [];
  const toggle = (id: number) =>
    void formik.setFieldValue(
      "serviceIds",
      formik.values.serviceIds.includes(id)
        ? formik.values.serviceIds.filter((value) => value !== id)
        : [...formik.values.serviceIds, id],
    );

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 p-5 bg-white dark:bg-gray-800 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
        Servicios de turnos · {headquarterName}
      </h3>
      {error ? (
        <div role="alert" className="space-y-2 text-red-700 dark:text-red-300">
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void loadServices(headquarterId)}
          >
            Reintentar consulta
          </Button>
        </div>
      ) : null}
      {isLoading || (!data && !error) ? (
        <LoadingState variant="section" label="Cargando servicios de la sede…" />
      ) : null}
      {data ? (
        <form
          onSubmit={formik.handleSubmit}
          className="space-y-4"
          aria-busy={busy}
        >
          <p className="text-sm text-slate-600 dark:text-gray-300">
            Configuración vigente:{" "}
            {data.assignedServiceIds.length === 0
              ? "sin asignaciones. Configura manualmente los servicios para permitir nuevas solicitudes."
              : `${data.services
                  .filter((service) => service.isAssigned)
                  .map((service) => service.name)
                  .join(
                    ", ",
                  )}${inactiveIds.length ? ` · ${inactiveIds.length} asignaciones inactivas` : ""}`}
          </p>
          {canEdit ? <fieldset disabled={busy} className="space-y-2">
            <legend className="mb-2 font-medium">Selección para guardar</legend>
            {data.services.length === 0 ? (
              <p>No hay servicios activos disponibles para asignar.</p>
            ) : null}
            {data.services.map((service) => (
              <label
                key={service.id}
                className={`flex items-center gap-3 rounded-xl p-2 ${formik.values.serviceIds.includes(service.id) ? "bg-color2/40" : ""}`}
              >
                <Input
                  type="checkbox"
                  variant="checkbox"
                  checked={formik.values.serviceIds.includes(service.id)}
                  onChange={() => toggle(service.id)}
                />
                {service.name} ·{" "}
                {service.isAssigned ? "Asignado actualmente" : "No asignado"}
              </label>
            ))}
            {inactiveIds.map((id) => (
              <label key={id} className="flex items-center gap-3 p-2">
                <Input
                  type="checkbox"
                  variant="checkbox"
                  checked={formik.values.serviceIds.includes(id)}
                  onChange={() => toggle(id)}
                />
                Servicio #{id} · asignado, fuera del catálogo activo (retíralo
                para guardar)
              </label>
            ))}
          </fieldset> : null}
          {canEdit ? <p className="text-sm text-slate-500 dark:text-gray-400">
            Los cambios de selección solo serán vigentes después de guardar. Una
            selección vacía retira todas las asignaciones.
          </p> : null}
          {canEdit ? <Button
            type="submit"
            isLoading={isSaving || formik.isSubmitting}
            disabled={busy}
          >
            Guardar servicios
          </Button> : null}
        </form>
      ) : null}
      {canEdit && pendingRemoval ? (
        <ModalDefault
          isOpen
          onClose={() => { if (!isSaving) setPendingRemoval(null); }}
          size="sm"
          title="Confirmar retiro de servicios"
          footerVariant="form"
          submitText="Retirar y guardar"
          showSubmitButton
          isSubmitting={isSaving}
          funtionClick={() => void persist(pendingRemoval, true).finally(() => setPendingRemoval(null))}
        >
          <p>Se eliminarán las ofertas y horarios por piso de los servicios retirados. Los demás servicios conservarán su configuración.</p>
        </ModalDefault>
      ) : null}
    </section>
  );
};

export default TurnoSedeServiciosSection;
