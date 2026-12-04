import { useState, type ChangeEvent } from "react";
import type { FormikProps } from "formik";
import { IdCard } from "lucide-react";
import type { ITurnoRequestForm } from "@/models/ITurnos";
import TurnoKeyboardField from "./TurnoKeyboardField";

interface TurnoIdentityFieldsProps {
  formik: FormikProps<ITurnoRequestForm>;
  onIdentityChange: () => void;
  defaultKeyboardOpen?: boolean;
}

const TurnoIdentityFields = ({
  formik,
  onIdentityChange,
  defaultKeyboardOpen = false,
}: TurnoIdentityFieldsProps) => {
  const [keyboardOpen, setKeyboardOpen] = useState(defaultKeyboardOpen);
  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    onIdentityChange();
    formik.handleChange(event);
  };
  return (
    <div className="space-y-5">
      <TurnoKeyboardField
        keyboard="numeric"
        open={keyboardOpen}
        onOpenChange={setKeyboardOpen}
        onValueChange={(value) => {
          onIdentityChange();
          void formik.setFieldValue("documentNumber", value);
        }}
        name="documentNumber"
        label="Número de documento"
        aria-label="Número de documento"
        required
        inputMode="numeric"
        autoComplete="off"
        maxLength={20}
        icon={<IdCard className="h-5 w-5" />}
        value={formik.values.documentNumber}
        onChange={handleChange}
        onBlur={formik.handleBlur}
        touched={formik.touched.documentNumber}
        error={formik.errors.documentNumber}
        size="lg"
      />
      <p className="text-sm leading-relaxed text-slate-500 dark:text-gray-400">
        Si ya tienes un turno activo hoy, podrás recuperarlo con tu documento.
      </p>
    </div>
  );
};

export default TurnoIdentityFields;
