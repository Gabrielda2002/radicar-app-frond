import { useFormik } from "formik";
import { useCallback, useState } from "react";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { MdSupportAgent } from "react-icons/md";
import FormModal from "@/components/common/Ui/FormModal";
import Button from "@/components/common/Ui/Button";
import Select from "@/components/common/Ui/Select";
import Input from "@/components/common/Ui/Input";
import { AnimatePresence } from "framer-motion";
import { IoDocumentTextOutline } from "react-icons/io5";
import InputAutocompletado from "@/components/common/InputAutoCompletado/InputAutoCompletado";
import Textarea from "@/components/common/Ui/Textarea";
import useTicketsStore from "../Store/useTicketsStore";
import { DESK_CONFIG } from "../config/ConfigDesk";

interface TicketFormValues {
  type: string;
  title: string;
  description: string;
  categoryId: string;
  file: File | null;
  attachmentType?: string;
  userId: string | number;
}

const HelpDesk = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { createTicket, error, isLoading } = useTicketsStore();

  const user = localStorage.getItem("user");
  const idUsuario = user ? JSON.parse(user).id : "";

  const schemaValidation = Yup.object({
    type: Yup.string().required("El tipo es requerido"),

    title: Yup.string()
      .required("El titulo es requerido")
      .min(5, "El titulo debe tener al menos 5 caracteres")
      .max(50, "El titulo debe tener maximo 50 caracteres"),

    description: Yup.string()
      .required("La descripcion es requerida")
      .min(10, "La descripcion debe tener al menos 10 caracteres")
      .max(500, "La descripcion debe tener maximo 500 caracteres"),

    categoryId: Yup.number().required("La categoria es requerida"),

    file: Yup.mixed<File>()
      .nullable()
      .test(
        "fileRequiredWhenAttachmentType",
        "El archivo es requerido cuando se selecciona un tipo de archivo",
        function (value) {
          const attachmentType = (this.parent?.attachmentType ?? "") as string;
          const hasAttachmentType = attachmentType.trim().length > 0;

          if (!hasAttachmentType) return true;
          return value instanceof File;
        },
      )
      .test(
        "fileSize",
        "El archivo es demasiado grande. El tamaño máximo es 5MB.",
        (value) => {
          if (!(value instanceof File)) return true;
          return value.size <= 5 * 1024 * 1024;
        },
      ),

    attachmentType: Yup.string()
      .nullable()
      .test(
        "attachmentTypeRequiredWhenFile",
        "El tipo de archivo es requerido cuando se adjunta un archivo",
        function (value) {
          const file = this.parent?.file as File | null | undefined;
          const hasFile = file instanceof File;

          if (!hasFile) return true;
          return typeof value === "string" && value.trim().length > 0;
        },
      ),
  });

  const handleSubmit = useCallback(
    async (values: TicketFormValues) => {
      await createTicket(values, () => {
        toast.success("Ticket creado exitosamente.");
        formik.resetForm();
        setIsModalOpen(false);
      });
    },
    [createTicket],
  );

  const formik = useFormik<TicketFormValues>({
    initialValues: {
      title: "",
      type: "",
      description: "",
      categoryId: "",
      file: null,
      attachmentType: "",
      userId: idUsuario,
    },
    validationSchema: schemaValidation,
    onSubmit: handleSubmit,
  });

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      <Button
        onClick={handleOpenModal}
        title="Solicitar Soporte"
        variant="secondary"
        size="xs"
        className="h-9 w-9 lg:h-12 lg:w-12"
      >
        <MdSupportAgent className="w-5 h-5 lg:w-7 lg:h-7" />
      </Button>

      <FormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Formulario de Mesa de Ayuda"
        onSubmit={formik.handleSubmit}
        isSubmitting={isLoading}
        isValid={formik.isValid && formik.dirty}
        submitText="Enviar"
        size="lg"
      >
        <div className="p-4 space-y-4">
          <h3 className="text-4xl font-bold text-color dark:text-gray-200">
            Formulario de Mesa de Ayuda
          </h3>

          <p className="text-base text-black dark:text-gray-200">
            Por favor rellene los siguientes campos con su respectiva
            informacion para solicitar ayuda.
          </p>

          <div>
            <div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  options={[
                    { value: "Solicitud", label: "Solicitud" },
                    { value: "Incidente", label: "Incidente" },
                  ]}
                  label="Tipo"
                  id="type"
                  name="type"
                  value={formik.values.type}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  variant="default"
                  error={
                    formik.touched.type && formik.errors.type
                      ? formik.errors.type
                      : undefined
                  }
                  touched={formik.touched.type}
                  required
                />

                <InputAutocompletado
                  label="Categoria"
                  required
                  apiRoute={
                    DESK_CONFIG.categoryRequiresType
                      ? formik.values.type
                        ? `${DESK_CONFIG.categoryRoute}/${formik.values.type}`
                        : ""
                      : DESK_CONFIG.categoryRoute
                  }
                  onInputChanged={(value: string) => {
                    formik.setFieldValue("categoryId", value);
                  }}
                  placeholder={
                    DESK_CONFIG.categoryRequiresType && !formik.values.type
                      ? "Primero selecciona un tipo"
                      : "Buscar categoría..."
                  }
                  error={
                    formik.touched.categoryId && formik.errors.categoryId
                      ? formik.errors.categoryId
                      : undefined
                  }
                  touched={formik.touched.categoryId}
                  disabled={DESK_CONFIG.categoryRequiresType && !formik.values.type}
                />

                <Input
                  label="Titulo"
                  id="title"
                  name="title"
                  value={formik.values.title}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.title && formik.errors.title
                      ? formik.errors.title
                      : undefined
                  }
                  touched={formik.touched.title}
                  required
                />

                <Select
                  label="Tipo de Archivo"
                  options={[...DESK_CONFIG.attachmentsOptions]}
                  id="attachmentType"
                  name="attachmentType"
                  value={formik.values.attachmentType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  variant="default"
                  error={
                    formik.touched.attachmentType && formik.errors.attachmentType
                      ? formik.errors.attachmentType
                      : undefined
                  }
                  touched={formik.touched.attachmentType}
                />

                <Input
                  type="file"
                  label="Adjuntar Archivo"
                  id="file"
                  name="file"
                  onChange={(event) => {
                    const file = event.target.files ? event.target.files[0] : null;
                    formik.setFieldValue("file", file);
                  }}
                  onBlur={formik.handleBlur}
                  touched={formik.touched.file}
                  error={
                    formik.touched.file && formik.errors.file
                      ? formik.errors.file
                      : undefined
                  }
                  icon={<IoDocumentTextOutline className="w-4 h-4" />}
                />

                <div className="col-span-1 w-full sm:col-span-2">
                  <Textarea
                    label="Descripcion"
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    id="description"
                    name="description"
                    onChange={formik.handleChange}
                    value={formik.values.description}
                    onBlur={formik.handleBlur}
                    placeholder="Descripcion de la solicitud"
                    required
                    error={
                      formik.touched.description && formik.errors.description
                        ? formik.errors.description
                        : undefined
                    }
                    touched={formik.touched.description}
                    maxLength={500}
                    showCharCount
                    autoResize
                  />
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <div>
                    <div className="p-4 text-white bg-red-500 rounded-lg shadow-lg">
                      {error}
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </FormModal>
    </>
  );
};

export default HelpDesk;
