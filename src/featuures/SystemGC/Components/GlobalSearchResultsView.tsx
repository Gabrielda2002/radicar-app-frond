import React, { useState } from "react";
import {
  ArrowDownTrayIcon,
  ArrowRightIcon,
  DocumentIcon,
  DocumentTextIcon,
  EyeIcon,
  FolderIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import PdfViewer from "@/components/common/PDFViewer/PdfViewer";
import { toast } from "react-toastify";
import { useSecureFileAccess } from "../Hooks/useSecureFileAccess";
import {
  IGlobalSearchResults,
  ISearchFileResult,
  ISearchFolderResult,
} from "../Types/IFileManager";
import { getSecureFileViewUrl } from "../Services/systemGC.service";

interface GlobalSearchResultsViewProps {
  query: string;
  results: IGlobalSearchResults | null;
  isSearching: boolean;
  error: string | null;
  onOpenFolder: (folder: ISearchFolderResult) => void;
  onOpenFileFolder: (file: ISearchFileResult) => void;
  onRetry: () => void;
}

const SECTION_LABELS: Record<string, string> = {
  suh: "Sistema Único de Habilitación",
  ci: "Centro de Investigación",
  sst: "Seguridad y Salud en el Trabajo",
  sgc: "Sistema Gestión de Calidad",
};

const GlobalSearchResultsView: React.FC<GlobalSearchResultsViewProps> = ({
  query,
  results,
  isSearching,
  error,
  onOpenFolder,
  onOpenFileFolder,
  onRetry,
}) => {
  const { downloadSecureFile } = useSecureFileAccess();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const isPending = isSearching || (!results && !error);
  const hasResults = Boolean(results && (results.folders.length || results.files.length));

  const openFile = async (file: ISearchFileResult) => {
    try {
      if (file.mimeType === "application/pdf") {
        setPdfUrl(await getSecureFileViewUrl(file.id));
        return;
      }

      await downloadSecureFile(file.id);
    } catch {
      toast.error("No se pudo abrir o descargar el archivo");
    }
  };

  const renderPath = (items: { id: string | number; name: string }[], itemName?: string) =>
    ["Inicio", ...items.map((item) => item.name), ...(itemName ? [itemName] : [])].join(" / ");

  return (
    <section aria-live="polite" aria-busy={isPending} className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-gray-100">
            Resultados para “{query}”
          </h2>
        </div>
        {hasResults && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {(results?.folders.length ?? 0) + (results?.files.length ?? 0)} coincidencias
          </p>
        )}
      </div>

      {isPending && (
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-teal-700 border-t-transparent dark:border-teal-300 dark:border-t-transparent" />
          Buscando en las cuatro áreas…
        </div>
      )}

      {!isPending && error && (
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

      {!isPending && !error && !hasResults && (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-6 text-center dark:border-gray-700 dark:bg-gray-800">
          <MagnifyingGlassIcon className="h-9 w-9 text-gray-400 dark:text-gray-500" aria-hidden="true" />
          <p className="mt-3 font-medium text-gray-800 dark:text-gray-200">No hay coincidencias</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Prueba con otro nombre o término de búsqueda.
          </p>
        </div>
      )}

      {!isPending && !error && hasResults && (
        <div className="space-y-7">
          {!!results?.folders.length && (
            <section aria-labelledby="global-search-folders">
              <h3 id="global-search-folders" className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Carpetas <span className="ml-1 text-gray-400">({results.folders.length})</span>
              </h3>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {results.folders.map((folder) => (
                  <button
                    key={`${folder.section}-${folder.id}`}
                    type="button"
                    onClick={() => onOpenFolder(folder)}
                    className="group flex min-w-0 items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-teal-500"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                      <FolderIcon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-gray-900 dark:text-gray-100">{folder.name}</span>
                      <span className="mt-1 block truncate text-xs text-gray-500 dark:text-gray-400" title={renderPath(folder.breadcrumb, folder.name)}>
                        {renderPath(folder.breadcrumb, folder.name)}
                      </span>
                    </span>
                    <span className="max-w-32 shrink-0 truncate rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 sm:max-w-44 dark:bg-gray-700 dark:text-gray-300">
                      {SECTION_LABELS[folder.section] ?? folder.section}
                    </span>
                    <ArrowRightIcon className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700 dark:group-hover:text-teal-300" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {!!results?.files.length && (
            <section aria-labelledby="global-search-files">
              <h3 id="global-search-files" className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Archivos <span className="ml-1 text-gray-400">({results.files.length})</span>
              </h3>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {results.files.map((file) => {
                  const FileIcon = file.mimeType === "application/pdf" ? DocumentTextIcon : DocumentIcon;
                  const ActionIcon = file.mimeType === "application/pdf" ? EyeIcon : ArrowDownTrayIcon;
                  return (
                    <article
                      key={`${file.section}-${file.id}`}
                      className="flex min-w-0 items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-gray-700 dark:text-gray-200">
                        <FileIcon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => openFile(file)}
                          className="block max-w-full truncate text-left font-semibold text-gray-900 hover:text-teal-800 focus-visible:outline-none focus-visible:underline dark:text-gray-100 dark:hover:text-teal-300"
                          title={file.name}
                        >
                          {file.name}
                        </button>
                        <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400" title={renderPath(file.breadcrumb)}>
                          {renderPath(file.breadcrumb)}
                        </p>
                        <span className="mt-2 inline-flex max-w-full truncate rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          {SECTION_LABELS[file.section] ?? file.section}
                        </span>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <button
                          type="button"
                          onClick={() => openFile(file)}
                          aria-label={`Abrir o descargar ${file.name}`}
                          className="rounded-md p-2 text-gray-500 transition hover:bg-gray-100 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-teal-300"
                        >
                          <ActionIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenFileFolder(file)}
                          className="whitespace-nowrap rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-teal-500 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:border-gray-600 dark:text-gray-200 dark:hover:text-teal-300"
                        >
                          Ir a la carpeta
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {pdfUrl && (
        <PdfViewer pdfFile={pdfUrl} onClose={() => setPdfUrl(null)} isOpen={!!pdfUrl} />
      )}
    </section>
  );
};

export default GlobalSearchResultsView;
