// * Fuctions and Hooks
import React, { useEffect, useMemo, useRef, useState } from "react";
import Pagination from "@/components/common/PaginationTable/PaginationTable";
import LoadingSpinner from "@/components/common/LoadingSpinner/LoadingSpinner";
import usePagination from "@/hooks/usePagination";

// * Icons
import { useFetchAreaDependency } from "../Hooks/useFetchAreaDependency";
import { AnyItem, IItemType, ItemStrategyFactory } from "../strategies/ItemStrategy";
import FilterChips from "./FilterChips";
import { useItemsFilter } from "../Hooks/useItemsFilter";
import Input from "@/components/common/Ui/Input";
import Select from "@/components/common/Ui/Select";
import { useSecureFileAccess } from "@/featuures/SystemGC/Hooks/useSecureFileAccess";
import { Menu, MenuButton, MenuItems } from "@headlessui/react";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import GlobalSearchTrigger from "./GlobalSearchTrigger";
import ModalItemsDetails from "./Modals/ModalItemsDetails";

// * Interface
interface ItemsListProps {
  invetario: AnyItem[] | null;
  tipoItem: IItemType;
  idSede: number;
  onItemsUpdate: () => void;
  targetItemId?: string | number | null;
  onTargetItemProcessed?: () => void;
  globalSearchTerm?: string;
  onGlobalSearchChange?: (value: string) => void;
  globalSearchInputRef?: React.RefObject<HTMLInputElement | null>;
  isGlobalSearchActive?: boolean;
  globalSearchResultsNode?: React.ReactNode;
}

const ItemsList: React.FC<ItemsListProps> = ({
  invetario,
  tipoItem,
  idSede,
  onItemsUpdate,
  targetItemId,
  onTargetItemProcessed,
  globalSearchTerm = "",
  onGlobalSearchChange,
  globalSearchInputRef,
  isGlobalSearchActive = false,
  globalSearchResultsNode,
}) => {
  // * Estados para almacenar datos

  const strategy = useMemo(
    () => ItemStrategyFactory.getStrategy(tipoItem),
    [tipoItem]
  );

  const { areaDependency } = useFetchAreaDependency();
  const [selectedAreaDependency, setSelectedAreaDependency] = useState<
    string[]
  >([]);
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const areaDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedDetailItem, setSelectedDetailItem] = useState<AnyItem | null>(null);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);

  const { openSecureFile } = useSecureFileAccess();

  const [isLoading, setIsLoading] = useState(true);
  const ITEMS_PER_PAGE = 12;
  const [itemsPerPage] = useState(ITEMS_PER_PAGE);

  const { query, setQuery, filteredData } = useItemsFilter({
    data: invetario,
    strategy,
    tipoItem,
    selectedAreaDependency,
  }) 

  const { currentPage, totalPages, paginate, currentData, setItemsPerPage } =
    usePagination<AnyItem>(
      filteredData,
      itemsPerPage
    );

  const handleItemsPerPageChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setItemsPerPage(Number(e.target.value));
  };

  useEffect(() => {
    if (!showAreaDropdown) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        areaDropdownRef.current &&
        !areaDropdownRef.current.contains(event.target as Node)
      ) {
        setShowAreaDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showAreaDropdown]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 1000); // Simular carga inicial
    return () => clearTimeout(timeout);
  }, [tipoItem]);

  const navigateToItem = (targetId: string | number) =>  {
    if(!filteredData || filteredData.length === 0) return 1;

    const targetIndex = filteredData.findIndex(item => 
      item.id.toString() === targetId.toString()
    );

    if(targetIndex === -1){
      console.log(`Item with Id ${targetId} not found in filtered data`);
      return 1;
    }

    const targetPage = Math.floor(targetIndex / itemsPerPage) + 1;

    paginate(targetPage);

    return targetPage;
  }

  useEffect(() => {
    if (targetItemId && filteredData.length > 0) {
      const timer = setTimeout(() => {
        const targetPage = navigateToItem(targetItemId);
        
        const findAndScrollToElement = (attempts = 0, maxAttempts = 10) => {
          const elementId = `item-${targetItemId}`;
          const element = document.getElementById(elementId);
  
          if (element) {
            element.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
  
            // Resalta la tarjeta con el mismo efecto del hover (sin fondo azul)
            setHighlightedItemId(targetItemId.toString());

            setTimeout(() => {
              setHighlightedItemId(null);
              onTargetItemProcessed?.();
            }, 2600);
            
            console.log(`Successfully navigated to item ${targetItemId} on page ${targetPage}`);
          } else if (attempts < maxAttempts) {
            setTimeout(() => findAndScrollToElement(attempts + 1, maxAttempts), 100);
          } else {
            console.error(`Could not find element ${elementId} after ${maxAttempts} attempts on page ${targetPage}`);
          }
        };
  
        findAndScrollToElement();
      }, 100);
  
      return () => clearTimeout(timer);
    }
  }, [targetItemId, filteredData, itemsPerPage]);

  return (
    <>
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div>
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <h2 className="flex text-2xl md:text-3xl dark:text-white">
              Inventario de {tipoItem}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {onGlobalSearchChange && (
                <GlobalSearchTrigger
                  value={globalSearchTerm}
                  onChange={onGlobalSearchChange}
                  inputRef={globalSearchInputRef}
                />
              )}
              {strategy?.renderCreateButton(
                idSede,
                null,
                onItemsUpdate,
                null,
                false
              )}
            </div>
          </div>

          {isGlobalSearchActive && globalSearchResultsNode ? (
            <div className="mt-6">{globalSearchResultsNode}</div>
          ) : (
            <>

          {/* Search Form */}
          <div className="relative flex items-center mt-6 mb-6">
            <Input
              type="text"
              className="w-full p-2 border-2 rounded-md dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              placeholder="Buscar"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {/* filtro pora inventario general */}
            {tipoItem === "general/inventory" && (
              <div ref={areaDropdownRef} className="relative ml-2">
                <button
                  type="button"
                  className="flex items-center gap-2 p-2 truncate bg-white border-2 rounded-md border-gray-300 text-gray-500 dark:bg-gray-800 dark:text-white dark:border-gray-600"
                  onClick={() => setShowAreaDropdown(!showAreaDropdown)}
                >
                  Filtro dependencia
                  <span className="ml-1">&#9662;</span>
                </button>
                {showAreaDropdown && (
                  <div className="absolute z-40 w-56 mt-2 overflow-auto bg-white border border-gray-300 rounded shadow-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400 max-h-60">
                    {areaDependency?.map((a) => (
                      <label
                        key={a.id}
                        className="flex items-center px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <input
                          type="checkbox"
                          checked={selectedAreaDependency.includes(a.name)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedAreaDependency((prev) => [
                                ...prev,
                                a.name,
                              ]);
                            } else {
                              setSelectedAreaDependency((prev) =>
                                prev.filter((name) => name !== a.name)
                              );
                            }
                          }}
                          className="mr-2"
                        />
                        <span>{a.name}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* chips filtros activos */}
                <FilterChips
                  selectedFilters={selectedAreaDependency}
                  onRemoveFilter={(filter) =>
                    setSelectedAreaDependency((prev) =>
                      prev.filter((name) => name !== filter)
                    )
                  }
              />
              </div>
            )}
            <Select
              options={[
                {value: "12", label: "12"},
                {value: "20", label: "20"},
                {value: "32", label: "32"}
              ]}
              name="itemsPerPage"
              id=""
              onChange={handleItemsPerPageChange}
              className="border-2 ml-2 border-stone-300 h-11.25 w-25 rounded-md  focus:outline-none text-stone-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {filteredData.length > 0 && invetario && invetario.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {currentData().map((item: AnyItem) => (
                <div
                  key={item.id}
                  id={`item-${item.id}`}
                  onClick={() => setSelectedDetailItem(item)}
                  className={`group relative flex min-h-32 cursor-pointer flex-col overflow-visible rounded-xl border bg-white p-3 text-left transition-all duration-300 hover:z-30 hover:shadow-xl dark:bg-gray-800 dark:hover:bg-gray-800 dark:hover:shadow-black/50 ${
                    highlightedItemId === item.id.toString()
                      ? "z-30 border-teal-700 ring-2 ring-teal-600 shadow-xl dark:border-teal-800 dark:ring-teal-700 dark:shadow-black/50"
                      : "border-gray-200 shadow-md dark:border-gray-700 dark:shadow-black/30"
                  }`}
                >
                  <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                    {strategy?.getIcon("h-6 w-6")}
                  </span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-10 z-0 text-gray-400 dark:text-gray-600"
                  >
                    {strategy?.getIcon("h-12 w-12")}
                  </span>
                  <div
                    className="absolute right-3 top-3 z-20"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <Menu as="div" className="relative inline-block text-left">
                      <MenuButton
                        aria-label={`Acciones de ${strategy?.getName(item)}`}
                        className="inline-flex cursor-pointer w-full justify-center gap-x-1.5 rounded-md bg-gray-100 text-center text-sm font-semibold shadow-sm transition hover:scale-105 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-700"
                      >
                        <EllipsisVerticalIcon
                          aria-hidden="true"
                          className="h-8 w-8 text-gray-600 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200"
                        />
                      </MenuButton>
                      <MenuItems
                        transition
                        className="absolute top-full right-0 z-50 mt-2 w-48 md:w-56 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-gray-200 ring-opacity-5 transition focus:outline-none data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-leave:duration-75 data-enter:ease-out data-leave:ease-in dark:bg-gray-900 dark:ring-gray-800"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <div className="flex flex-col [&_.relative.group]:w-full [&_.relative.group>div]:hidden [&_button]:flex [&_button]:w-full [&_button]:cursor-pointer [&_button]:flex-row-reverse [&_button]:items-center [&_button]:justify-between [&_button]:rounded-none [&_button]:border-0 [&_button]:bg-transparent [&_button]:px-4 [&_button]:py-2 [&_button]:text-left [&_button]:text-sm [&_button]:font-normal [&_button]:text-gray-700 [&_button]:shadow-none [&_button]:hover:bg-blue-100 [&_button]:hover:text-gray-900 [&_button]:after:content-[attr(data-label)] dark:[&_button]:bg-transparent dark:[&_button]:text-gray-100 dark:[&_button]:hover:bg-gray-600 [&_svg]:h-5 [&_svg]:w-5">
                          {strategy?.renderActionButtons(
                            item,
                            onItemsUpdate,
                            openSecureFile
                          )}
                        </div>
                      </MenuItems>
                    </Menu>
                  </div>
                  <h3 className="relative z-10 max-w-[calc(100%-3.5rem)] wrap-break-word text-sm font-medium leading-snug text-gray-900 dark:text-gray-300">
                    {strategy?.getName(item)}
                  </h3>
                  <p className={`relative z-10 mt-1 max-w-[calc(100%-3.5rem)] wrap-break-word text-xs font-normal ${strategy?.getTypeLabel(item) ? "text-color dark:text-color" : "text-gray-500 dark:text-gray-200"}`}>
                    {strategy?.getTypeLabel(item)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xl font-bold text-center text-gray-600 dark:text-white">
              No hay registros
            </p>
          )}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={paginate}
          />
            </>
          )}

          {selectedDetailItem && (
            <ModalItemsDetails
              item={selectedDetailItem}
              tipoItem={tipoItem}
              refreshItems={onItemsUpdate}
              isOpen={Boolean(selectedDetailItem)}
              onClose={() => setSelectedDetailItem(null)}
            />
          )}
        </div>
      )}
    </>
  );
};

export default ItemsList;
