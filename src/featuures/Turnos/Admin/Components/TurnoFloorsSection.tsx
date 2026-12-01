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
import type { ITurnoFloorAdmin } from "@/models/ITurnoAdmin";
import { useStoreTurnoFloors } from "../store/useStoreTurnoFloors";
import TurnoFloorOffers from "./TurnoFloorOffers";

const EMPTY_FLOORS: ITurnoFloorAdmin[] = [];

const schema = Yup.object({
  code: Yup.string()
    .trim()
    .max(20, "El código admite hasta 20 caracteres.")
    .required("Ingresa el código."),
  name: Yup.string()
    .trim()
    .max(100, "El nombre admite hasta 100 caracteres.")
    .required("Ingresa el nombre."),
});

const TurnoFloorsSection = ({
  headquarterId,
  canEdit,
  revision,
}: {
  headquarterId: number;
  canEdit: boolean;
  revision: number;
}) => {
  const snapshot = useStoreTurnoFloors((s) => s.floors[headquarterId]);
  const { loadFloors, saveFloor, removeFloor } = useStoreTurnoFloors();
  const [editing, setEditing] = useState<ITurnoFloorAdmin | null>();
  const [deleting, setDeleting] = useState<ITurnoFloorAdmin | null>(null);
  const [selectedId, setSelectedId] = useState<number>();
  const floors = snapshot?.data ?? EMPTY_FLOORS;
  const selected = floors.find(({ id }) => id === selectedId);
  const busy = snapshot?.isLoading || snapshot?.isSaving;

  useEffect(() => {
    void loadFloors(headquarterId);
  }, [headquarterId, loadFloors]);

  const table = useTableState({ data: floors, searchFields: ["code", "name"] });
  const form = useFormik({
    enableReinitialize: true,
    initialValues: { code: editing?.code ?? "", name: editing?.name ?? "" },
    validationSchema: schema,
    onSubmit: async ({ code, name }) => {
      if (!canEdit) return;
      if (
        await saveFloor(
          { headquarterId, code: code.trim().toUpperCase(), name: name.trim() },
          editing?.id,
        )
      ) {
        setEditing(undefined);
        toast.success("Piso guardado.");
      }
    },
  });

  const handleDelete = async () => {
    if (!canEdit || !deleting) return;
    if (await removeFloor(headquarterId, deleting.id)) {
      if (selectedId === deleting.id) setSelectedId(undefined);
      toast.success("Piso eliminado.");
    }
    setDeleting(null);
  };

  const closeForm = () => {
    if (!snapshot?.isSaving) setEditing(undefined);
  };

  const columns: ColumnConfig<ITurnoFloorAdmin>[] = [
    {
      key: "code",
      size: "xs" as const,
      header: "Código",
      accessor: (item) => item.code,
    },
    {
      key: "name",
      size: "md" as const,
      header: "Piso / sala de espera",
      accessor: (item) => item.name,
    },
    {
      key: "actions",
      size: "sm" as const,
      header: "Acciones",
      render: (item) => (
        <div>
          <Button
            type="button"
            size="sm"
            variant={selectedId === item.id ? "primary" : "outline"}
            aria-pressed={selectedId === item.id}
            onClick={() => setSelectedId(item.id)}
          >
            Servicios y horarios
          </Button>
          {canEdit ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busy}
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
                disabled={busy}
                onClick={() => setDeleting(item)}
              >
                Eliminar
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-4 p-5 border border-slate-200 rounded-xl dark:border-gray-700">
      <h3 className="text-lg font-semibold">Pisos de atención</h3>
      <p className="text-sm text-slate-600 dark:text-gray-300">
        Cada piso representa una sala de espera de esta sede.
      </p>
      {snapshot?.error ? (
        <div
          role="alert"
          className="space-y-2 text-sm text-red-700 dark:text-red-300"
        >
          <p>{snapshot.error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void loadFloors(headquarterId)}
          >
            Actualizar pisos
          </Button>
        </div>
      ) : null}
      <DataTableContainer
        searchValue={table.searchQuery}
        onSearchChange={table.setSearchQuery}
        searchPlaceholder="Buscar piso"
        itemsPerPage={table.itemsPerPage}
        onItemsPerPageChange={table.setItemsPerPage}
        currentPage={table.currentPage}
        totalPages={table.totalPages}
        onPageChange={table.paginate}
        headerActions={
          canEdit ? (
            <Button
              type="button"
              disabled={busy}
              onClick={() => {
                form.resetForm();
                setEditing(null);
              }}
            >
              Agregar piso
            </Button>
          ) : undefined
        }
      >
        <DataTable
          data={table.currentData()}
          columns={columns}
          getRowKey={(item) => item.id}
          loading={snapshot?.isLoading ?? !snapshot}
          emptyMessage="Esta sede todavía no tiene pisos configurados."
        />
      </DataTableContainer>

      {selected ? (
        <TurnoFloorOffers
          key={`${selected.id}-${revision}`}
          floor={selected}
          canEdit={canEdit}
        />
      ) : null}
      {canEdit && editing !== undefined ? (
        <Modal isOpen onClose={closeForm} size="md">
          <ModalHeader
            title={editing ? "Editar piso" : "Nuevo piso"}
            onClose={closeForm}
            showCloseButton={!snapshot?.isSaving}
          />
          <ModalBody>
            <form
              onSubmit={form.handleSubmit}
              className="space-y-4 p-6"
              noValidate
            >
              {snapshot?.error ? (
                <p
                  role="alert"
                  className="text-sm text-red-700 dark:text-red-300"
                >
                  {snapshot.error}
                </p>
              ) : null}
              <Input
                label="Código"
                aria-label="Código"
                name="code"
                value={form.values.code}
                maxLength={20}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                touched={form.touched.code}
                error={form.errors.code}
              />
              <Input
                label="Nombre del piso"
                aria-label="Nombre del piso"
                name="name"
                value={form.values.name}
                maxLength={100}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
                touched={form.touched.name}
                error={form.errors.name}
              />
              <div className="flex flex-wrap justify-end gap-3">
                <Button type="button" variant="outline" disabled={snapshot?.isSaving} onClick={closeForm}>
                  Cancelar
                </Button>
                <Button type="submit" isLoading={busy || form.isSubmitting}>
                  Guardar piso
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
            if (!busy) setDeleting(null);
          }}
          onConfirm={() => void handleDelete()}
          itemName={deleting?.name}
          isDeleting={snapshot?.isSaving}
        />
      ) : null}
    </section>
  );
};

export default TurnoFloorsSection;
