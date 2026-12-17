import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import {
  DataTable,
  DataTableContainer,
  useTableState,
  type ColumnConfig,
} from "@/components/common/ReusableTable";
import Button from "@/components/common/Ui/Button";
import LoadingState from "@/components/common/LoadingState";
import { useAuth } from "@/context/authContext";
import { useStoreHeadquarters } from "@/store/useStoreHeadquarters";
import type { ITurnoSedeConfigAdmin } from "@/models/ITurnoAdmin";
import { useStoreTurnoAdmin } from "../store/useStoreTurnoAdmin";
import TurnoPublicLinks from "../Components/TurnoPublicLinks";
import TurnoSedeForm from "../Components/TurnoSedeForm";
import TurnoSedePickerModal, {
  type ITurnoSedeOption,
} from "../Components/TurnoSedePickerModal";
import TurnoModulosSection from "../Components/TurnoModulosSection";
import TurnoSedeServiciosSection from "../Components/TurnoSedeServiciosSection";
import TurnoSedeClassificationsSection from "../Components/TurnoSedeClassificationsSection";
import TurnoFloorsSection from "../Components/TurnoFloorsSection";
import TurnoAtrilSection from "../Components/TurnoAtrilSection";

interface ISelectedSede {
  headquarterId: number;
  headquarterName: string;
}

const ADMIN_ROLE = 1;

const TurnoAdminPage = () => {
  const { rol } = useAuth();
  const userRole = Number(rol);
  const canEdit = userRole === ADMIN_ROLE;
  const canRead = canEdit || userRole === 2;

  const sedes = useStoreTurnoAdmin((state) => state.data.sedes);
  const error = useStoreTurnoAdmin((state) => state.error);
  const isLoading = useStoreTurnoAdmin((state) => state.isLoading);
  const loadSedes = useStoreTurnoAdmin((state) => state.loadSedes);
  const headquarters = useStoreHeadquarters((state) => state.headquarters);
  const getHeadquarters = useStoreHeadquarters(
    (state) => state.getHeadquarters,
  );

  const [selected, setSelected] = useState<ISelectedSede | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [offersRevisions, setOffersRevisions] = useState<
    Record<number, number>
  >({});

  useEffect(() => {
    if (canRead) void loadSedes();
    if (canEdit) void getHeadquarters();
  }, [canEdit, canRead, loadSedes, getHeadquarters]);

  const availableSedes = useMemo<ITurnoSedeOption[]>(
    () =>
      headquarters
        .filter(
          (headquarter) =>
            !sedes.some((sede) => sede.headquarterId === headquarter.id),
        )
        .map((headquarter) => ({ id: headquarter.id, name: headquarter.name })),
    [headquarters, sedes],
  );

  const selectedConfig = useMemo(
    () =>
      selected
        ? (sedes.find(
            (sede) => sede.headquarterId === selected.headquarterId,
          ) ?? null)
        : null,
    [selected, sedes],
  );

  const tableState = useTableState<ITurnoSedeConfigAdmin>({
    data: sedes,
    searchFields: ["headquarterName", "slug"],
    initialItemsPerPage: 10,
  });

  const columns: ColumnConfig<ITurnoSedeConfigAdmin>[] = [
    {
      key: "headquarterName",
      header: "Sede",
      size: "sm",
      accessor: (item) => item.headquarterName,
    },
    {
      key: "slug",
      header: "Slug",
      size: "sm",
      accessor: (item) => item.slug,
    },
    {
      key: "isEnabled",
      header: "Estado",
      size: "xs",
      render: (item) =>
        item.isEnabled ? (
          <span className="text-green-600 dark:text-green-400">Activa</span>
        ) : (
          <span className="text-red-600 dark:text-red-400">Inactiva</span>
        ),
    },
    {
      key: "isFloorRoutingEnabled",
      header: "Enrutamiento",
      render: (item) => (item.isFloorRoutingEnabled ? "Por pisos" : "Por sede"),
    },
    {
      key: "location",
      header: "Ubicación",
      size: "md",
      render: (item) => `${item.latitude}, ${item.longitude}`,
    },
    {
      key: "geoRadiusMeters",
      header: "Radio",
      size: "xs",
      render: (item) => `${item.geoRadiusMeters} m`,
    },
    {
      key: "averageServiceMinutes",
      header: "Promedio",
      size: "xs",
      render: (item) => `${item.averageServiceMinutes} min`,
    },
  ];

  if (!canRead)
    return (
      <p className="p-6 text-center text-slate-600 dark:text-gray-300">
        No tienes permisos para administrar la configuración de turnos.
      </p>
    );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Administración de turnos
        </h2>
        <p className="text-sm text-slate-500 dark:text-gray-400">
          {canEdit
            ? "Configura clasificaciones, horarios, pisos, servicios, módulos, atriles y enlaces públicos por sede."
            : "Consulta la configuración de turnos por sede · Solo lectura"}
        </p>
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      ) : null}

      {isLoading && sedes.length === 0 ? (
        <LoadingState variant="page" label="Cargando sedes configuradas…" />
      ) : (
        <DataTableContainer
          searchValue={tableState.searchQuery}
          onSearchChange={tableState.setSearchQuery}
          searchPlaceholder="Buscar sede o slug"
          itemsPerPage={tableState.itemsPerPage}
          onItemsPerPageChange={tableState.setItemsPerPage}
          currentPage={tableState.currentPage}
          totalPages={tableState.totalPages}
          onPageChange={tableState.paginate}
          headerActions={
            canEdit ? (
              <Button
                type="button"
                onClick={() => setIsPickerOpen(true)}
                icon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Agregar sede
              </Button>
            ) : undefined
          }
        >
          <DataTable
            data={tableState.currentData()}
            columns={columns}
            getRowKey={(item) => String(item.id)}
            loading={isLoading}
            error={error}
            emptyMessage="Todavía no hay sedes configuradas para turnos."
            renderActions={(item) => (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setSelected({
                    headquarterId: item.headquarterId,
                    headquarterName: item.headquarterName,
                  })
                }
                icon={<Pencil className="h-4 w-4" aria-hidden="true" />}
              />
            )}
          />
        </DataTableContainer>
      )}

      {selected ? (
        <div className="space-y-6">
          {canEdit ? (
            <TurnoSedeForm
              key={`form-${selected.headquarterId}`}
              headquarterId={selected.headquarterId}
              headquarterName={selected.headquarterName}
              initial={selectedConfig}
              otherSedes={sedes.filter(
                (sede) => sede.headquarterId !== selected.headquarterId,
              )}
              onSaved={() => undefined}
              onCancel={() => setSelected(null)}
            />
          ) : (
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">
                {selected.headquarterName}
              </h3>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelected(null)}
              >
                Cerrar consulta
              </Button>
            </div>
          )}
          {selectedConfig ? (
            <TurnoPublicLinks
              key={`links-${selected.headquarterId}`}
              slug={selectedConfig.slug}
              headquarterId={selected.headquarterId}
              isFloorRoutingEnabled={selectedConfig.isFloorRoutingEnabled}
            />
          ) : null}
          {selectedConfig && canEdit ? (
            <TurnoAtrilSection
              key={`atril-${selected.headquarterId}`}
              headquarterId={selected.headquarterId}
              headquarterName={selected.headquarterName}
            />
          ) : null}
          {selectedConfig ? (
            <TurnoSedeServiciosSection
              key={`services-${selected.headquarterId}`}
              {...selected}
              canEdit={canEdit}
              onServicesRemoved={() =>
                setOffersRevisions((revisions) => ({
                  ...revisions,
                  [selected.headquarterId]:
                    (revisions[selected.headquarterId] ?? 0) + 1,
                }))
              }
            />
          ) : null}
          {selectedConfig ? (
            <TurnoSedeClassificationsSection
              key={`classifications-${selected.headquarterId}`}
              headquarterId={selected.headquarterId}
              headquarterName={selected.headquarterName}
              canEdit={canEdit}
            />
          ) : null}
          {selectedConfig ? (
            <TurnoFloorsSection
              key={`floors-${selected.headquarterId}`}
              headquarterId={selected.headquarterId}
              canEdit={canEdit}
              revision={offersRevisions[selected.headquarterId] ?? 0}
            />
          ) : null}
          {selectedConfig ? (
            <TurnoModulosSection
              key={`modules-${selected.headquarterId}`}
              headquarterId={selected.headquarterId}
              headquarterName={selected.headquarterName}
              canEdit={canEdit}
            />
          ) : null}
        </div>
      ) : null}

      <TurnoSedePickerModal
        isOpen={canEdit && isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        sedes={availableSedes}
        onSelect={(sede) => {
          setIsPickerOpen(false);
          setSelected({
            headquarterId: sede.id,
            headquarterName: sede.name,
          });
        }}
      />
    </div>
  );
};

export default TurnoAdminPage;
