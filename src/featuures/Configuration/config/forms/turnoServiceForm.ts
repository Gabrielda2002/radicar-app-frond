import * as Yup from "yup";
import type {
  FieldDefinition,
  TableFormConfig,
} from "@/components/common/Modals/GenericFormModal/types";
import { TURNO_SERVICE_ENDPOINT } from "@/featuures/Turnos/Admin/services/turnos-admin.service";
import { STATUS_OPTIONS } from "./optionsLoaders";

const nameField: FieldDefinition = {
  name: "name",
  label: "Nombre del servicio",
  type: "text",
  gridColumn: "full",
  required: true,
};

const codeField: FieldDefinition = {
  name: "code",
  label: "Código",
  type: "text",
  gridColumn: "half",
  placeholder: "Ej. LABORATORIO",
};

const ticketPrefixField: FieldDefinition = {
  name: "ticketPrefix",
  label: "Prefijo del ticket",
  type: "text",
  gridColumn: "half",
  placeholder: "Ej. LAB",
};

const invalidNameMessage =
  "El nombre del servicio debe tener entre 3 y 150 caracteres";
const nameSchema = Yup.string()
  .trim()
  .min(3, invalidNameMessage)
  .max(150, invalidNameMessage)
  .required(invalidNameMessage);

const codeSchema = Yup.string()
  .trim()
  .matches(/^[A-Za-z][A-Za-z0-9_]{0,63}$/, {
    message:
      "El código del servicio debe usar letras mayúsculas, números o guion bajo",
    excludeEmptyString: true,
  });

const ticketPrefixSchema = Yup.string()
  .trim()
  .matches(/^[A-Za-z]{1,3}$/, {
    message: "El prefijo del ticket debe tener entre 1 y 3 letras",
    excludeEmptyString: true,
  });

export const turnoServiceForm: TableFormConfig = {
  endPoint: TURNO_SERVICE_ENDPOINT,
  create: {
    fields: [nameField, codeField, ticketPrefixField],
    validationSchema: Yup.object({
      name: nameSchema,
      code: codeSchema,
      ticketPrefix: ticketPrefixSchema,
    }),
    mapInitialValues: () => ({ name: "", code: "", ticketPrefix: "" }),
  },
  edit: {
    fields: [
      nameField,
      {
        ...codeField,
        readOnly: (source) => source?.code === "CONFIRMACION_CITAS",
      },
      ticketPrefixField,
      { name: "status", label: "Estado", type: "select", options: STATUS_OPTIONS, required: true },
    ],
    validationSchema: Yup.object({
      name: nameSchema,
      code: codeSchema,
      ticketPrefix: ticketPrefixSchema,
      status: Yup.number().oneOf([0, 1]).required("El estado es obligatorio"),
    }),
    mapInitialValues: (source) => ({
      id: source?.id,
      name: source?.name ?? "",
      code: source?.code ?? "",
      ticketPrefix: source?.ticketPrefix ?? "",
      status: source?.status ? 1 : 0,
    }),
  },
};
