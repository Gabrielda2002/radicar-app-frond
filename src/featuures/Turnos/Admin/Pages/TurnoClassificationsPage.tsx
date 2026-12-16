import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import {
  DataTable,
  DataTableContainer,
  useTableState,
  type ColumnConfig,
} from "@/components/common/ReusableTable";
import ConfirmDeletePopup from "@/components/common/ConfirmDeletePopUp/ConfirmDeletePopUp";
import Button from "@/components/common/Ui/Button";
import Input from "@/components/common/Ui/Input";
import Modal from "@/components/common/Ui/Modal";
import ModalBody from "@/components/common/Ui/ModalBody";
import ModalHeader from "@/components/common/Ui/ModalHeader";
import { useAuth } from "@/context/authContext";
import type { ITurnoClassificationAdmin } from "@/models/ITurnoAdmin";
import { useStoreTurnoClassifications } from "../store/useStoreTurnoClassifications";

const columns: ColumnConfig<ITurnoClassificationAdmin>[] = [
  { key: "code", header: "Código", accessor: (item) => item.code },
  { key: "name", header: "Nombre", accessor: (item) => item.name },
  {
    key: "isActive",
    header: "Estado",
    render: (item) => (item.isActive ? "Activa" : "Inactiva"),
  },
];

const schema = Yup.object({
  code: Yup.string()
    .trim()
    .uppercase()
    .matches(
      /^[A-Z0-9_]{2,64}$/,
      "Usa de 2 a 64 letras, números o guiones bajos.",
    )
    .required("Ingresa el código."),
  name: Yup.string()
    .trim()
    .max(100, "El nombre admite hasta 100 caracteres.")
    .required("Ingresa el nombre."),
  isActive: Yup.boolean().required(),
});

const TurnoClassificationsPage = () => {
  const { rol } = useAuth();
  const canEdit = Number(rol) === 1;
  const canRead = canEdit || Number(rol) === 2;
  const { data, error, isLoading, isSaving, load, save, remove } =
    useStoreTurnoClassifications();
  const [editing, setEditing] = useState<ITurnoClassificationAdmin | null>();
  const [deleting, setDeleting] = useState<ITurnoClassificationAdmin | null>(
    null,
  );

  useEffect(() => {
    if (canRead) void load();
  }, [canRead, load]);

  const table = useTableState({ data, searchFields: ["code", "name"] });
  const form = useFormik({
    enableReinitialize: true,
    initialValues: {
      code: editing?.code ?? "",
      name: editing?.name ?? "",
      isActive: editing?.isActive ?? true,
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      if (!canEdit) return;
      const ok = await save(
        {
          ...values,
          code: values.code.trim().toUpperCase(),
          name: values.name.trim(),
        },
        editing?.id,
      );
      if (ok) {
        setEditing(undefined);
        toast.success("Clasificación guardada.");
      }
    },
  });

  const closeForm = () => {
    if (!isSaving) setEditing(undefined);
  };

  const handleDelete = async () => {
    if (!canEdit || !deleting) return;
    if (await remove(deleting.id)) {
      toast.success("Clasificación eliminada.");
    } else {
      toast.error(
        useStoreTurnoClassifications.getState().error ??
          "No se pudo eliminar la clasificación.",
      );
    }
    setDeleting(null);
  };

  if (!canRead)
    return (
      <p>No tienes permisos para consultar las clasificaciones de turnos.</p>
    );

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Clasificaciones de turnos</h2>
        <p className="text-sm text-slate-600 dark:text-gray-300">
          {canEdit
            ? "Las clasificaciones activas se asignan por sede en la administración de turnos. Desactiva las que deban conservarse en el historial."
            : "Consulta del catálogo · Solo lectura"}
        </p>
      </div>
      {error ? (
        <div
          className="space-y-2 text-sm text-red-700 dark:text-red-300"
          role="alert"
        >
          <p>{error}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isLoading || isSaving}
            onClick={() => void load()}
          >
            Actualizar catálogo
          </Button>
        </div>
      ) : null}
      <DataTableContainer
        searchValue={table.searchQuery}
        onSearchChange={table.setSearchQuery}
        searchPlaceholder="Buscar por código o nombre"
        itemsPerPage={table.itemsPerPage}
        onItemsPerPageChange={table.setItemsPerPage}
        currentPage={table.currentPage}
        totalPages={table.totalPages}
        onPageChange={table.paginate}
        headerActions={
          canEdit ? (
            <Button
              type="button"
              disabled={isLoading || isSaving}
              onClick={() => {
                form.resetForm();
                setEditing(null);
              }}
            >
              Nueva clasificación
            </Button>
          ) : undefined
        }
      >
        <DataTable
          data={table.currentData()}
          columns={columns}
          getRowKey={(item) => item.id}
          loading={isLoading}
          emptyMessage="No hay clasificaciones de turnos."
          renderActions={
            canEdit
              ? (item) => (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isSaving}
                      onClick={() => {
                        form.resetForm();
                        setEditing(item);
                      }}
                    >
                      Editar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      disabled={isSaving}
                      onClick={() => setDeleting(item)}
                    >
                      Eliminar
                    </Button>
                  </div>
                )
              : undefined
          }
        />
      </DataTableContainer>
      {canEdit && editing !== undefined ? (
        <Modal isOpen onClose={closeForm} size="md">
          <ModalHeader
            title={editing ? "Editar clasificación" : "Nueva clasificación"}
            onClose={closeForm}
            showCloseButton={!isSaving}
          />
          <ModalBody>
            <form
              onSubmit={form.handleSubmit}
              className="space-y-4 p-6"
              noValidate
            >
              {error ? (
                <p
                  role="alert"
                  className="text-sm text-red-700 dark:text-red-300"
                >
                  {error}
                </p>
              ) : null}
              <Input
                label="Código"
                aria-label="Código"
                name="code"
                value={form.values.code}
                readOnly={Boolean(editing)}
                maxLength={64}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                touched={form.touched.code}
                error={form.errors.code}
              />
              <Input
                label="Nombre"
                aria-label="Nombre"
                name="name"
                value={form.values.name}
                maxLength={100}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                touched={form.touched.name}
                error={form.errors.name}
              />
              <Input
                type="checkbox"
                variant="checkbox"
                label="Clasificación activa"
                aria-label="Clasificación activa"
                name="isActive"
                checked={form.values.isActive}
                onChange={form.handleChange}
              />
              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={closeForm}
                >
                  Cancelar
                </Button>
                <Button type="submit" isLoading={isSaving || form.isSubmitting}>
                  Guardar clasificación
                </Button>
              </div>
            </form>
          </ModalBody>
        </Modal>
      ) : null}
      {canEdit ? (
        <ConfirmDeletePopup
          isOpen={Boolean(deleting)}
          onClose={() => {
            if (!isSaving) setDeleting(null);
          }}
          onConfirm={() => void handleDelete()}
          itemName={deleting?.name}
          isDeleting={isSaving}
        />
      ) : null}
    </section>
  );
};

export default TurnoClassificationsPage;
