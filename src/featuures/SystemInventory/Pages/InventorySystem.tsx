//*Fuctions and Hooks
import ItemsList from "../Components/ItemsList";
import SedesList from "../Components/sedesList";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DeviceCard from "@/components/common/DevicesCard/DevicesCard";
import ModalSection from "@/components/common/HeaderPage/HeaderPage";
import DepartamentosList from "../Components/DepartamentosList";
import { useStoreHeadquarters } from "@/store/useStoreHeadquarters";
import { useFetchDepartment } from "../Hooks/useFetchDeparment";
import { Hammer, Tv, Smartphone } from "lucide-react";

//*Icons and Images
import COMPUTO from "@/assets/InvetorySystem/Images/COMPUTOS.jpg";
import TELECO from "@/assets/InvetorySystem/Images/TELECOMUNICACIONES.webp";
import {
  ComputerDesktopIcon,
  SignalIcon,
} from "@heroicons/react/24/outline";
import LoadingSpinner from "@/components/common/LoadingSpinner/LoadingSpinner";
import StatiticsScreemItems from "../Components/StatiticsScreenItems";
import { GlobalSearchResult, useGlobalSearch } from "../Hooks/useGlobalSearch";
import InventoryGlobalSearchResults from "../Components/InventoryGlobalSearchResults";
import useFetchItems from "../Hooks/UseFetchItems";
import { IItemType, ItemStrategyFactory } from "../strategies/ItemStrategy";
import BreadCrumb from "@/featuures/SystemGC/Components/BreadCrumb";
import GlobalSearchTrigger from "../Components/GlobalSearchTrigger";
import { useFetchItemsInvNum } from "../Hooks/useFetchItemsInvNum";
import DuplicateInventoryList from "../Components/DuplicateInventoryList";

const SistemaInventario: React.FC = () => {

  const {
    items: itemsInvNum,
    loading: loadingInvNum,
    error: errorInvNum,
    refetch: refetchInvNum,
  } = useFetchItemsInvNum();

  const {
    department: departments,
    loading: loadingDepartment,
    errordepartment,
  } = useFetchDepartment();

  // estados para manejar las selecciones y pantallas
  const [departmentSelect, setDepartmentSelect] = useState<number | null>(null);
  const [sedeSelect, setSedeSelect] = useState<number | null>(null);
  const [tipoItem, setTipoItem] = useState<IItemType | null>(null);
  const [screen, setScreen] = useState<
    "departamentos" | "sedes" | "tipoItem" | "items"
  >("departamentos");
  const [globalSearchTerm, setGlobalSearchTerm] = useState("");
  const [searchRetry, setSearchRetry] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [targetItemId, setTargetItemId] = useState<string | number | null>(null);

  const {
    searchResults,
    isSearching,
    searchError,
    performGlobalSearch,
    clearResults,
  } = useGlobalSearch();

  const normalizedSearchTerm = globalSearchTerm.trim();
  const isGlobalSearchActive = normalizedSearchTerm.length >= 2;

  useEffect(() => {
    if (!isGlobalSearchActive) {
      clearResults();
      return;
    }

    const timeoutId = window.setTimeout(() => {
      performGlobalSearch(normalizedSearchTerm);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [normalizedSearchTerm, isGlobalSearchActive, performGlobalSearch, clearResults, searchRetry]);

  const handleNavigateToItem = useCallback((result: GlobalSearchResult) => {
    setSedeSelect(result.sedeId);
    setDepartmentSelect(result.departmentId);
    setTargetItemId(result.item.id);
    setTipoItem(result.tipoItem);
    setScreen("items");
    setGlobalSearchTerm("");
    clearResults();
  }, [clearResults]);

  const clearTargetItemId = useCallback(() => {
    setTargetItemId(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }

      if (event.key === "Escape" && globalSearchTerm) {
        setGlobalSearchTerm("");
        clearResults();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [globalSearchTerm, clearResults]);

  const { sedes, getHeadquartersByDepartment, clearSedes } =
    useStoreHeadquarters();

  useEffect(() => {
    if (departmentSelect) {
      getHeadquartersByDepartment(departmentSelect);
    }
  }, [departmentSelect, getHeadquartersByDepartment]);

  useEffect(() => {
    return () => {
      clearSedes();
    };
  }, [clearSedes]);

  // traer los items
  const { items, refetch } = useFetchItems(sedeSelect, tipoItem);

  const handleItemsUpdate = useCallback(() => {
    refetch();
    refetchInvNum();
  }, [refetch, refetchInvNum]);

  const breadcrumbPath = useMemo(() => {
    const path = [{ id: "departamentos", name: "Inicio" }];

    if (screen === "departamentos") return path;

    const deptName =
      departments?.find((d) => d.id === departmentSelect)?.name || "Departamento";
    path.push({ id: "sedes", name: deptName });

    if (screen === "sedes") return path;

    const sedeName =
      sedes?.find((s) => s.id === sedeSelect)?.name || "Sede";
    path.push({ id: "tipoItem", name: sedeName });

    if (screen === "tipoItem" || !tipoItem) return path;

    const categoryLabel = ItemStrategyFactory.getMetadata(tipoItem).label;
    path.push({ id: "items", name: categoryLabel });

    return path;
  }, [screen, departments, departmentSelect, sedes, sedeSelect, tipoItem]);

  const handleBreadcrumbNavigate = useCallback((stepId: string) => {
    if (stepId === "departamentos") {
      setScreen("departamentos");
      setDepartmentSelect(null);
      setSedeSelect(null);
      setTipoItem(null);
    } else if (stepId === "sedes") {
      setScreen("sedes");
      setSedeSelect(null);
      setTipoItem(null);
    } else if (stepId === "tipoItem") {
      setScreen("tipoItem");
      setTipoItem(null);
    }
  }, []);
  //*Logica para implementar el sistema de Loading
  const [isLoading, setisLoading] = useState(true);
  const [showContent, setShowContent] = useState(false);

  const handleFinishLoading = () => {
    setisLoading(false);
    setShowContent(true);
  };

  return (
    <>
      {isLoading ? (
        <LoadingSpinner duration={200} onFinish={handleFinishLoading} />
      ) : (
        <div className={` ${showContent ? "opacity-100" : "opacity-0"}`}>
          <div className="border-b border-gray-300 bg-slate-200 pb-3 dark:border-gray-700 dark:bg-gray-900 md:-mx-4 md:-mt-4 md:px-4 md:pt-4">
            <ModalSection
              title="Módulo Inventario"
              breadcrumb={[
                { label: "Inicio", path: "/home" },
                { label: "/ Sistema De Inventario", path: "" },
              ]}
            />
          </div>

          <section className="container-tabla bg-gray-50 px-4 py-5 dark:bg-gray-900 sm:px-6 md:-mx-4 md:px-8">
            <div className="mb-11 ml-0 w-full min-w-0">
              {screen !== "departamentos" && (
                <div className="mb-3 rounded-lg border border-gray-200 bg-gray-200 px-4 py-2 dark:border-gray-700 dark:bg-gray-700">
                  <BreadCrumb
                    path={breadcrumbPath}
                    onNavigate={handleBreadcrumbNavigate}
                  />
                </div>
              )}

              {screen !== "items" && (
                <div className="mb-4 flex justify-end">
                  <GlobalSearchTrigger
                    value={globalSearchTerm}
                    onChange={setGlobalSearchTerm}
                    inputRef={searchInputRef}
                  />
                </div>
              )}

              {isGlobalSearchActive && screen !== "items" ? (
                <InventoryGlobalSearchResults
                  query={normalizedSearchTerm}
                  results={searchResults}
                  isSearching={isSearching}
                  error={searchError}
                  onSelectResult={handleNavigateToItem}
                  onRetry={() => setSearchRetry((prev) => prev + 1)}
                />
              ) : (
                <>
                  <div>
                    <div>
                      {screen === "departamentos" && (
                    <>
                      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {loadingDepartment ? (
                          <LoadingSpinner />
                        ) : errordepartment ? (
                          <p>{errordepartment}</p>
                        ) : (
                          <DepartamentosList
                            departamentos={departments}
                            onSelected={(departamento) => {
                              setDepartmentSelect(departamento.id);
                              setScreen("sedes");
                            }}
                          />
                        )}
                      </div>

                      {/* listado de items con el mismo numero de inventario */}
                      <DuplicateInventoryList
                        groups={itemsInvNum}
                        loading={loadingInvNum}
                        error={errorInvNum}
                        onNavigateToItem={handleNavigateToItem}
                      />
                    </>
                  )}
                </div>

                {screen === "sedes" && departmentSelect && (
                  <>
                    <SedesList
                      sedes={sedes}
                      onSelect={(sede) => {
                        setSedeSelect(sede.id);
                        setScreen("tipoItem"); // cambia la pantalla a items
                      }}
                    />
                  </>
                )}

                {screen === "tipoItem" && sedeSelect && (
                  <>
                    <h1 className="text-2xl font-bold mt-5  text-gray-800 dark:text-gray-200">
                      Información general
                    </h1>
                    <StatiticsScreemItems idHeadquartersSelected={sedeSelect} />
                    <div>
                      <h2 className="mb-4 text-2xl md:text-3xl dark:text-white">
                        Categorías
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                      <DeviceCard
                        title="Computadores"
                        description="Contenido de la Sección"
                        image={COMPUTO}
                        icon={
                          <ComputerDesktopIcon className="w-8 h-8 text-gray-200" />
                        }
                        onClick={() => {
                          setTipoItem("equipments");
                          setScreen("items");
                        }}
                      />
                      <DeviceCard
                        title="Dispositivos de red"
                        description="Contenido de la Sección"
                        image={TELECO}
                        icon={<SignalIcon className="w-8 h-8 text-gray-200" />}
                        onClick={() => {
                          setTipoItem("devices-red");
                          setScreen("items");
                        }}
                      />
                      <DeviceCard
                        title="Inventario General"
                        description="Contenido de la Sección"
                        image={TELECO}
                        icon={<Hammer className="w-8 h-8 text-gray-200" />}
                        onClick={() => {
                          setTipoItem("general/inventory");
                          setScreen("items");
                        }}
                      />
                      <DeviceCard
                        title="Televisores"
                        description="Inventario de televisores"
                        image={TELECO}
                        icon={<Tv className="w-8 h-8 text-gray-200" />}
                        onClick={() => {
                          setTipoItem("tv/inventory");
                          setScreen("items");
                        }}
                      />
                      <DeviceCard
                        title="Celulares"
                        description="Inventario de celulares"
                        image={TELECO}
                        icon={<Smartphone className="w-8 h-8 text-gray-200" />}
                        onClick={() => {
                          setTipoItem("phones/inventory");
                          setScreen("items");
                        }}
                      />
                    </div>
                  </>
                )}

                {screen === "items" && sedeSelect && tipoItem && (
                  <ItemsList
                    invetario={items}
                    tipoItem={tipoItem}
                    idSede={sedeSelect}
                    onItemsUpdate={handleItemsUpdate}
                    targetItemId={targetItemId}
                    onTargetItemProcessed={clearTargetItemId}
                    globalSearchTerm={globalSearchTerm}
                    onGlobalSearchChange={setGlobalSearchTerm}
                    globalSearchInputRef={searchInputRef}
                    isGlobalSearchActive={isGlobalSearchActive}
                    globalSearchResultsNode={
                      <InventoryGlobalSearchResults
                        query={normalizedSearchTerm}
                        results={searchResults}
                        isSearching={isSearching}
                        error={searchError}
                        onSelectResult={handleNavigateToItem}
                        onRetry={() => setSearchRetry((prev) => prev + 1)}
                      />
                    }
                  />
                )}
              </div>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
};

export default SistemaInventario;
