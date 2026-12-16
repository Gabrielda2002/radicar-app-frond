import { useEffect, useMemo } from "react";
import { useFormik, type FormikErrors } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import Button from "@/components/common/Ui/Button";
import Input from "@/components/common/Ui/Input";
import LoadingState from "@/components/common/LoadingState";
import type {
  ITurnoSedeClassificationInput,
  ITurnoSedeClassifications,
} from "@/models/ITurnoAdmin";
import { useStoreTurnoAdmin } from "../store/useStoreTurnoAdmin";

interface TurnoSedeClassificationsSectionProps {
  headquarterId: number;
  headquarterName: string;
  canEdit: boolean;
}

interface IClassificationDraftItem {
  classificationId: number;
  fullDay: boolean;
  opensAt: string;
  closesAt: string;
}

interface IClassificationsFormValues {
  classifications: IClassificationDraftItem[];
}

const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const toTimeInputValue = (value: string | null): string =>
  value ? value.slice(0, 5) : "";

const formatScheduleLabel = (
  opensAt: string | null,
  closesAt: string | null,
): string =>
  opensAt && closesAt
    ? `${toTimeInputValue(opensAt)}–${toTimeInputValue(closesAt)}`
    : "Jornada completa";

const buildInitialItems = (
  data?: ITurnoSedeClassifications,
): IClassificationDraftItem[] => {
  if (!data) return [];
  const activeItems = data.classifications
    .filter((item) => item.isAssigned)
    .map((item) => {
      const opensAt = toTimeInputValue(item.opensAt);
      const closesAt = toTimeInputValue(item.closesAt);
      const hasSchedule = Boolean(opensAt && closesAt);
      return {
        classificationId: item.id,
        fullDay: !hasSchedule,
        opensAt: hasSchedule ? opensAt : "",
        closesAt: hasSchedule ? closesAt : "",
      };
    });
  const inactiveItems = data.assignedClassificationIds
    .filter((id) => !data.classifications.some((item) => item.id === id))
    .map((classificationId) => ({
      classificationId,
      fullDay: true,
      opensAt: "",
      closesAt: "",
    }));
  return [...activeItems, ...inactiveItems];
};

const getItemScheduleError = (
  errors:
    | string
    | string[]
    | FormikErrors<IClassificationDraftItem>[]
    | undefined,
  index: number,
): string | null => {
  if (!Array.isArray(errors)) return null;
  const entry = errors[index];
  if (!entry) return null;
  if (typeof entry === "string") return entry;
  return entry.opensAt ?? entry.closesAt ?? null;
};

const validationSchema = Yup.object({
  classifications: Yup.array()
    .of(
      Yup.object({
        classificationId: Yup.number().integer().positive().required(),
        fullDay: Yup.boolean().required(),
        opensAt: Yup.string().nullable().notRequired(),
        closesAt: Yup.string().nullable().notRequired(),
      }).test(
        "schedule-window",
        "Indica apertura y cierre válidos en formato 24h, con cierre posterior a la apertura.",
        (item) => {
          if (!item || item.fullDay) return true;
          const { opensAt, closesAt } = item;
          return Boolean(
            opensAt &&
            closesAt &&
            TIME_PATTERN.test(opensAt) &&
            TIME_PATTERN.test(closesAt) &&
            opensAt < closesAt,
          );
        },
      ),
    )
    .required(),
});

const TurnoSedeClassificationsSection = ({
  headquarterId,
  headquarterName,
  canEdit,
}: TurnoSedeClassificationsSectionProps) => {
  const data = useStoreTurnoAdmin(
    (s) => s.data.classificationsBySede[headquarterId],
  );
  const isLoading = useStoreTurnoAdmin(
    (s) => s.classificationsLoading[headquarterId],
  );
  const isSaving = useStoreTurnoAdmin(
    (s) => s.classificationsSaving[headquarterId],
  );
  const error = useStoreTurnoAdmin(
    (s) => s.classificationsError[headquarterId],
  );
  const loadSedeClassifications = useStoreTurnoAdmin(
    (s) => s.loadSedeClassifications,
  );
  const saveSedeClassifications = useStoreTurnoAdmin(
    (s) => s.saveSedeClassifications,
  );

  useEffect(() => {
    void loadSedeClassifications(headquarterId);
  }, [headquarterId, loadSedeClassifications]);

  const initialValues = useMemo<IClassificationsFormValues>(
    () => ({ classifications: buildInitialItems(data) }),
    [data],
  );

  const inactiveIds = useMemo(
    () =>
      data?.assignedClassificationIds.filter(
        (id) => !data.classifications.some((item) => item.id === id),
      ) ?? [],
    [data],
  );

  const formik = useFormik<IClassificationsFormValues>({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: async ({ classifications }) => {
      if (!canEdit || !data) return;
      const hasInactiveSelected = classifications.some(
        ({ classificationId }) =>
          !data.classifications.some((item) => item.id === classificationId),
      );
      if (hasInactiveSelected) {
        formik.setStatus(
          "Retira las clasificaciones inactivas fuera del catálogo antes de guardar.",
        );
        return;
      }
      formik.setStatus(undefined);
      const payload: ITurnoSedeClassificationInput[] = classifications.map(
        ({ classificationId, fullDay, opensAt, closesAt }) => ({
          classificationId,
          opensAt: fullDay ? null : opensAt,
          closesAt: fullDay ? null : closesAt,
        }),
      );
      const result = await saveSedeClassifications(headquarterId, payload);
      if (result.ok) {
        toast.success(
          result.message ?? "Clasificaciones y horarios de la sede guardados.",
        );
      } else {
        toast.error(
          result.message ??
            "No se pudieron guardar las clasificaciones de la sede.",
        );
      }
    },
  });

  const busy = Boolean(isLoading || isSaving || formik.isSubmitting);
  const assignedItems =
    data?.classifications.filter((item) => item.isAssigned) ?? [];

  const toggleClassification = (id: number) => {
    const current = formik.values.classifications;
    const exists = current.some((item) => item.classificationId === id);
    formik.setStatus(undefined);
    void formik.setFieldValue(
      "classifications",
      exists
        ? current.filter((item) => item.classificationId !== id)
        : [
            ...current,
            { classificationId: id, fullDay: true, opensAt: "", closesAt: "" },
          ],
    );
  };

  const setScheduleMode = (index: number, fullDay: boolean) => {
    const item = formik.values.classifications[index];
    if (!item) return;
    void formik.setFieldValue(`classifications.${index}`, {
      ...item,
      fullDay,
      opensAt: fullDay ? "" : item.opensAt,
      closesAt: fullDay ? "" : item.closesAt,
    });
  };

  return (
    <section className="space-y-4 p-5 bg-white border border-slate-200 rounded-xl dark:bg-gray-800 dark:border-gray-700">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Clasificaciones y horarios · {headquarterName}
        </h3>
        <p className="text-sm text-slate-500 dark:text-gray-400">
          {canEdit
            ? "Define qué trámites están habilitados en esta sede y su franja horaria diaria (hora de Colombia)."
            : "Consulta las clasificaciones y horarios configurados para esta sede · Solo lectura"}
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="space-y-2 text-sm text-red-700 dark:text-red-300"
        >
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void loadSedeClassifications(headquarterId)}
          >
            Reintentar consulta
          </Button>
        </div>
      ) : null}

      {isLoading || (!data && !error) ? (
        <LoadingState
          variant="section"
          label="Cargando clasificaciones de la sede…"
        />
      ) : null}

      {data && !canEdit ? (
        assignedItems.length > 0 || inactiveIds.length > 0 ? (
          <div className="space-y-2">
            <ul className="space-y-2 text-sm text-slate-700 dark:text-gray-200">
              {assignedItems.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 border border-slate-200 rounded-lg dark:border-gray-700"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-slate-600 dark:text-gray-300">
                    {formatScheduleLabel(item.opensAt, item.closesAt)}
                  </span>
                </li>
              ))}
            </ul>
            {inactiveIds.length > 0 ? (
              <p className="text-xs text-slate-500 dark:text-gray-400">
                {inactiveIds.length} asignaciones inactivas fuera del catálogo
                activo.
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-slate-600 dark:text-gray-300">
            Sin clasificaciones configuradas para esta sede.
          </p>
        )
      ) : null}

      {data && canEdit ? (
        <form
          onSubmit={formik.handleSubmit}
          className="space-y-4"
          noValidate
          aria-busy={busy}
        >
          <fieldset disabled={busy} className="space-y-3">
            <legend className="mb-2 text-sm font-medium text-slate-900 dark:text-white">
              Clasificaciones habilitadas en la sede
            </legend>
            {data.classifications.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-gray-300">
                No hay clasificaciones activas disponibles para asignar.
              </p>
            ) : null}

            {data.classifications.map((classification) => {
              const draftIndex = formik.values.classifications.findIndex(
                (item) => item.classificationId === classification.id,
              );
              const draft = formik.values.classifications[draftIndex];
              const isSelected = Boolean(draft);
              const rowError =
                formik.submitCount > 0 && draftIndex >= 0
                  ? getItemScheduleError(
                      formik.errors.classifications,
                      draftIndex,
                    )
                  : null;

              return (
                <div
                  key={classification.id}
                  className={`space-y-3 p-3 border rounded-xl transition-colors ${
                    isSelected
                      ? "bg-color2/20 border-color/40 dark:bg-teal-950/30 dark:border-teal-700"
                      : "border-slate-200 dark:border-gray-700"
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <Input
                      type="checkbox"
                      variant="checkbox"
                      checked={isSelected}
                      aria-label={classification.name}
                      onChange={() => toggleClassification(classification.id)}
                    />
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {classification.name}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-gray-400">
                      {classification.isAssigned
                        ? `Asignada · ${formatScheduleLabel(classification.opensAt, classification.closesAt)}`
                        : "No asignada"}
                    </span>
                  </label>

                  {draft ? (
                    <div className="space-y-3 pl-6 border-t border-slate-200/80 pt-3 dark:border-gray-700">
                      <div
                        role="radiogroup"
                        aria-label={`Disponibilidad horaria para ${classification.name}`}
                        className="flex flex-wrap gap-2"
                      >
                        <button
                          type="button"
                          role="radio"
                          aria-checked={draft.fullDay}
                          onClick={() => setScheduleMode(draftIndex, true)}
                          className={`px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors ${
                            draft.fullDay
                              ? "text-white bg-color border-color"
                              : "text-slate-700 bg-white border-slate-300 hover:bg-slate-50 dark:text-gray-200 dark:bg-gray-900 dark:border-gray-600 dark:hover:bg-gray-800"
                          }`}
                        >
                          Jornada completa
                        </button>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={!draft.fullDay}
                          onClick={() => setScheduleMode(draftIndex, false)}
                          className={`px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors ${
                            !draft.fullDay
                              ? "text-white bg-color border-color"
                              : "text-slate-700 bg-white border-slate-300 hover:bg-slate-50 dark:text-gray-200 dark:bg-gray-900 dark:border-gray-600 dark:hover:bg-gray-800"
                          }`}
                        >
                          Horario específico
                        </button>
                      </div>

                      {!draft.fullDay ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Input
                            type="time"
                            label={`Apertura: ${classification.name}`}
                            aria-label={`Apertura: ${classification.name}`}
                            value={draft.opensAt}
                            onChange={(e) =>
                              void formik.setFieldValue(
                                `classifications.${draftIndex}.opensAt`,
                                e.target.value,
                              )
                            }
                          />
                          <Input
                            type="time"
                            label={`Cierre: ${classification.name}`}
                            aria-label={`Cierre: ${classification.name}`}
                            value={draft.closesAt}
                            onChange={(e) =>
                              void formik.setFieldValue(
                                `classifications.${draftIndex}.closesAt`,
                                e.target.value,
                              )
                            }
                          />
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 dark:text-gray-400">
                          Disponible durante toda la jornada sin restricción de
                          horario.
                        </p>
                      )}

                      {rowError ? (
                        <p
                          role="alert"
                          className="text-xs font-medium text-red-700 dark:text-red-300"
                        >
                          {rowError}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {inactiveIds.map((id) => {
              const checked = formik.values.classifications.some(
                (item) => item.classificationId === id,
              );
              return (
                <label
                  key={id}
                  className="flex items-center gap-3 p-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl dark:text-amber-200 dark:bg-amber-950/30 dark:border-amber-800"
                >
                  <Input
                    type="checkbox"
                    variant="checkbox"
                    checked={checked}
                    onChange={() => toggleClassification(id)}
                  />
                  Clasificación #{id} · asignada, fuera del catálogo activo
                  (retírala para guardar)
                </label>
              );
            })}
          </fieldset>

          {formik.status ? (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">
              {String(formik.status)}
            </p>
          ) : null}

          <p className="text-sm text-slate-500 dark:text-gray-400">
            Los cambios solo serán vigentes después de guardar. Una selección
            vacía retira todas las clasificaciones de la sede.
          </p>

          <Button
            type="submit"
            isLoading={Boolean(isSaving || formik.isSubmitting)}
            disabled={busy || !formik.dirty}
          >
            Guardar clasificaciones
          </Button>
        </form>
      ) : null}
    </section>
  );
};

export default TurnoSedeClassificationsSection;
