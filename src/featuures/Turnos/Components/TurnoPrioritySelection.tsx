import type { FormikProps } from "formik";
import { Check } from "lucide-react";
import type { ITurnoRequestForm } from "@/models/ITurnos";
import { TURNO_PRIORITY_CONDITIONS } from "../utils/turnoPriority";

interface TurnoPrioritySelectionProps {
  formik: FormikProps<ITurnoRequestForm>;
}

const TurnoPrioritySelection = ({ formik }: TurnoPrioritySelectionProps) => {
  const error = formik.touched.priorityCondition
    ? formik.errors.priorityCondition
    : undefined;

  return (
    <fieldset
      className="space-y-5"
      aria-describedby={
        error
          ? "turno-priority-help turno-priority-error"
          : "turno-priority-help"
      }
    >
      <legend id="turno-priority-legend" className="sr-only">
        ¿Cuál de estas condiciones aplica para usted?
      </legend>
      <p
        id="turno-priority-help"
        className="text-base leading-relaxed text-slate-600 dark:text-gray-300"
      >
        Solo las personas adultas mayores, gestantes, con un niño en brazos o
        con discapacidad pueden acceder a la atención prioritaria.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {TURNO_PRIORITY_CONDITIONS.map((option) => {
          const selected = formik.values.priorityCondition === option.value;
          return (
            <label
              key={option.value}
              className={`flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-5 py-4 text-left transition has-focus-visible:outline-none has-focus-visible:ring-4 has-focus-visible:ring-emerald-500/50 ${
                selected
                  ? "border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-950/50"
                  : "border-slate-200 bg-white hover:border-emerald-400 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-emerald-500"
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name="priorityCondition"
                value={option.value}
                checked={selected}
                required
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error
                    ? "turno-priority-help turno-priority-error"
                    : "turno-priority-help"
                }
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <span className="text-lg font-semibold text-slate-900 dark:text-white">
                {option.label}
              </span>
              {selected ? (
                <Check
                  className="h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-300"
                  aria-hidden="true"
                />
              ) : null}
            </label>
          );
        })}
      </div>
      {error ? (
        <p
          id="turno-priority-error"
          role="alert"
          className="text-sm font-semibold text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
    </fieldset>
  );
};

export default TurnoPrioritySelection;
