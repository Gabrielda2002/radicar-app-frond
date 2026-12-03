import { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import Button from "@/components/common/Ui/Button";
import Input from "@/components/common/Ui/Input";
import LoadingState from "@/components/common/LoadingState";
import type {
  ITurnoFloorAdmin,
  TurnoFloorOfferInput,
} from "@/models/ITurnoAdmin";
import { useStoreTurnoAdmin } from "../store/useStoreTurnoAdmin";
import { useStoreTurnoFloors } from "../store/useStoreTurnoFloors";

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const schema = Yup.object({
  services: Yup.array()
    .of(
      Yup.object({
        serviceId: Yup.number().integer().positive().required(),
        opensAt: Yup.string().nullable(),
        closesAt: Yup.string().nullable(),
      }).test(
        "daily-window",
        "Indica ambas horas y un cierre posterior a la apertura, o deja ambas vacías.",
        (offer) => {
          if (!offer?.opensAt && !offer?.closesAt) return true;
          const { opensAt, closesAt } = offer;
          return Boolean(
            opensAt &&
            closesAt &&
            timePattern.test(opensAt) &&
            timePattern.test(closesAt) &&
            opensAt < closesAt,
          );
        },
      ),
    )
    .required(),
});

const TurnoFloorOffers = ({
  floor,
  canEdit,
}: {
  floor: ITurnoFloorAdmin;
  canEdit: boolean;
}) => {
  const snapshot = useStoreTurnoFloors((s) => s.offers[floor.id]);
  const loadOffers = useStoreTurnoFloors((s) => s.loadOffers);
  const saveOffers = useStoreTurnoFloors((s) => s.saveOffers);
  const site = useStoreTurnoAdmin(
    (s) => s.data.servicesBySede[floor.headquarterId],
  );
  const siteSaving = useStoreTurnoAdmin(
    (s) => s.servicesSaving[floor.headquarterId],
  );
  const eligible = (site?.services ?? []).filter(
    (service) => service.isAssigned,
  );

  useEffect(() => {
    void loadOffers(floor.id);
  }, [floor.id, loadOffers]);

  const form = useFormik<{ services: TurnoFloorOfferInput[] }>({
    enableReinitialize: true,
    initialValues: {
      services: (snapshot?.data ?? []).map(
        ({ serviceId, opensAt, closesAt }) => ({
          serviceId,
          opensAt,
          closesAt,
        }),
      ),
    },
    validationSchema: schema,
    onSubmit: async ({ services }) => {
      if (!canEdit || !site || siteSaving || !snapshot?.data) return;
      if (
        services.some(
          ({ serviceId }) => !eligible.some(({ id }) => id === serviceId),
        )
      ) {
        form.setStatus(
          "Retira las ofertas de servicios que ya no estén activos y asignados.",
        );
        return;
      }
      form.setStatus(undefined);
      if (await saveOffers(floor.id, services))
        toast.success("Servicios y horarios del piso guardados.");
    },
  });

  const toggleService = (id: number) => {
    const current = form.values.services;
    void form.setFieldValue(
      "services",
      current.some(({ serviceId }) => serviceId === id)
        ? current.filter(({ serviceId }) => serviceId !== id)
        : [...current, { serviceId: id, opensAt: null, closesAt: null }],
    );
  };

  const options = [
    ...eligible,
    ...(snapshot?.data ?? [])
      .filter(({ serviceId }) => !eligible.some(({ id }) => id === serviceId))
      .map(({ serviceId, serviceName }) => ({
        id: serviceId,
        name: `${serviceName} (no disponible para nuevas ofertas)`,
      })),
  ];
  const busy =
    snapshot?.isLoading ||
    snapshot?.isSaving ||
    siteSaving ||
    form.isSubmitting;

  return (
    <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-gray-700">
      <h4 className="font-semibold">Servicios y horarios · {floor.name}</h4>
      {snapshot?.error ? (
        <div
          role="alert"
          className="space-y-2 text-sm text-red-700 dark:text-red-300"
        >
          <p>{snapshot.error}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => void loadOffers(floor.id)}
          >
            Actualizar ofertas
          </Button>
        </div>
      ) : null}
      {snapshot?.isLoading ? (
        <LoadingState variant="section" label="Cargando servicios del piso…" />
      ) : null}
      {snapshot?.data && !canEdit ? (
        snapshot.data.length ? (
          <ul className="space-y-2 text-sm">
            {snapshot.data.map(
              ({ serviceId, serviceName, opensAt, closesAt }) => (
                <li key={serviceId}>
                  {serviceName} ·{" "}
                  {opensAt && closesAt
                    ? `${opensAt}–${closesAt}`
                    : "Jornada completa"}
                </li>
              ),
            )}
          </ul>
        ) : (
          <p>No hay servicios configurados en este piso.</p>
        )
      ) : null}
      {snapshot?.data && canEdit && site ? (
        <form onSubmit={form.handleSubmit} className="space-y-3" noValidate>
          <p className="text-sm text-slate-600 dark:text-gray-300">
            Las horas son locales. Deja las dos vacías para ofrecer el servicio
            toda la jornada.
          </p>
          {!options.length ? (
            <p>
              Asigna servicios activos a la sede antes de configurar este piso.
            </p>
          ) : null}
          <fieldset disabled={busy} className="space-y-3">
            <legend className="sr-only">
              Ofertas de servicios para {floor.name}
            </legend>
            {options.map(({ id, name }) => {
              const index = form.values.services.findIndex(
                ({ serviceId }) => serviceId === id,
              );
              const offer = form.values.services[index];
              const available = eligible.some((service) => service.id === id);
              return (
                <div
                  key={id}
                  className="space-y-2 p-3 border border-slate-200 rounded-lg dark:border-gray-700"
                >
                  <Input
                    type="checkbox"
                    variant="checkbox"
                    label={name}
                    aria-label={name}
                    checked={Boolean(offer)}
                    disabled={!available && !offer}
                    onChange={() => toggleService(id)}
                  />
                  {offer && available ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        type="time"
                        label={`Apertura: ${name}`}
                        aria-label={`Apertura: ${name}`}
                        value={offer.opensAt ?? ""}
                        onChange={(e) =>
                          void form.setFieldValue(
                            `services.${index}.opensAt`,
                            e.target.value || null,
                          )
                        }
                      />
                      <Input
                        type="time"
                        label={`Cierre: ${name}`}
                        aria-label={`Cierre: ${name}`}
                        value={offer.closesAt ?? ""}
                        onChange={(e) =>
                          void form.setFieldValue(
                            `services.${index}.closesAt`,
                            e.target.value || null,
                          )
                        }
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </fieldset>
          {form.status || (form.submitCount > 0 && form.errors.services) ? (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">
              {form.status ||
                "Indica ambas horas y un cierre posterior a la apertura, o deja ambas vacías."}
            </p>
          ) : null}
          <Button
            type="submit"
            disabled={busy || !form.dirty}
            isLoading={snapshot.isSaving}
          >
            Guardar servicios del piso
          </Button>
        </form>
      ) : null}
    </div>
  );
};

export default TurnoFloorOffers;
