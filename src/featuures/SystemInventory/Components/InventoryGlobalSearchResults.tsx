import React from "react";
import { ArrowRightIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { GlobalSearchResult } from "../Hooks/useGlobalSearch";
import { ItemStrategyFactory } from "../strategies/ItemStrategy";

interface InventoryGlobalSearchResultsProps {
  query: string;
  results: GlobalSearchResult[];
  isSearching: boolean;
  error: string | null;
  onSelectResult: (result: GlobalSearchResult) => void;
  onRetry: () => void;
}

const InventoryGlobalSearchResults: React.FC<
  InventoryGlobalSearchResultsProps
> = ({ query, results, isSearching, error, onSelectResult, onRetry }) => {
  const hasResults = results.length > 0;

  return (
    <section aria-live="polite" aria-busy={isSearching} className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-gray-100">
            Resultados para “{query}”
          </h2>
        </div>
        {!isSearching && hasResults && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {results.length} {results.length === 1 ? "coincidencia" : "coincidencias"}
          </p>
        )}
      </div>

      {isSearching && (
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-teal-700 border-t-transparent dark:border-teal-300 dark:border-t-transparent" />
          Buscando en todo el inventario…
        </div>
      )}

      {!isSearching && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p className="font-medium">No se pudo completar la búsqueda</p>
          <p className="mt-1 text-sm">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-md border border-current px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:hover:bg-red-900/40"
          >
            Intentar de nuevo
          </button>
        </div>
      )}

      {!isSearching && !error && !hasResults && (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-6 text-center dark:border-gray-700 dark:bg-gray-800">
          <MagnifyingGlassIcon
            className="h-9 w-9 text-gray-400 dark:text-gray-500"
            aria-hidden="true"
          />
          <p className="mt-3 font-medium text-gray-800 dark:text-gray-200">
            No hay coincidencias
          </p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Prueba con otro nombre, serial o número de inventario.
          </p>
        </div>
      )}

      {!isSearching && !error && hasResults && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {results.map((result, index) => {
            const metadata = ItemStrategyFactory.getMetadata(result.tipoItem);
            return (
              <button
                key={`${result.tipoItem}-${result.item.id}-${index}`}
                type="button"
                onClick={() => onSelectResult(result)}
                className="group flex min-w-0 cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-teal-500"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                  {result.strategy.getIcon("h-6 w-6")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-gray-900 dark:text-gray-100">
                    {result.strategy.getName(result.item)}
                  </span>
                  <span className="mt-1 block truncate text-xs text-gray-500 dark:text-gray-400">
                    {result.departmentName} / {result.sedeName}
                    {result.strategy.getTypeLabel(result.item)
                      ? ` · ${result.strategy.getTypeLabel(result.item)}`
                      : ""}
                  </span>
                </span>
                <span
                  className={`max-w-36 shrink-0 truncate rounded-full px-2.5 py-1 text-xs font-medium ${metadata.badgeClass}`}
                >
                  {metadata.label}
                </span>
                <ArrowRightIcon
                  className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700 dark:group-hover:text-teal-300"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default InventoryGlobalSearchResults;
