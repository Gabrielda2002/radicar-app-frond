//*Fuctions and hooks
import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import FileList from "@/featuures/SystemGC/Components/FileList";
import BreadCrumb from "@/featuures/SystemGC/Components/BreadCrumb";
import FolderList from "@/featuures/SystemGC/Components/FolderList";
import LoadingSpinner from "@/components/common/LoadingSpinner/LoadingSpinner";
import { useAuth } from "@/context/authContext";
import DropDownManu from "@/featuures/SystemGC/Components/DropDownManu";
import GlobalSearchResultsView from "@/featuures/SystemGC/Components/GlobalSearchResultsView";

//*Icons
import { DocumentDuplicateIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";

//*Properties
import ModalSection from "@/components/common/HeaderPage/HeaderPage";
import Button from "@/components/common/Ui/Button";
import useFileManagerStore from "../Store/useFileManagerStore";
import { ISearchFileResult, ISearchFolderResult } from "../Types/IFileManager";

export const SECTIONS = [
  { id: "suh", name: "Sistema Único de Habilitación", shortName: "Sis. Único de Habilitación" },
  { id: "ci", name: "Centro de Investigación", shortName: "Centro de Investigación" },
  { id: "sst", name: "Seguridad y Salud en el Trabajo", shortName: "SST" },
  { id: "sgc", name: "Sistema Gestión de Calidad", shortName: "Sis. Gestión de Calidad" },
];

const FileManager: React.FC = () => {
  const { rol } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandAll, setExpandAll] = useState(true);
  const [searchRetry, setSearchRetry] = useState(0);

  const {
    contents,
    isLoading,
    path,
    contentsError: error,
    section,
    navigateBackToFolder,
    setSection,
    fetchContents,
    searchResults,
    isSearching,
    searchError,
    searchGlobal,
    clearSearch,
    navigateToSearchTarget,
  } = useFileManagerStore();

  // Fetch inicial cuando monta el componente
  useEffect(() => {
    fetchContents();
  }, [fetchContents]);

  const normalizedSearchTerm = searchTerm.trim();

  useEffect(() => {
    if (normalizedSearchTerm.length < 2) {
      clearSearch();
      return;
    }

    clearSearch();
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      searchGlobal(normalizedSearchTerm, controller.signal);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [normalizedSearchTerm, searchGlobal, clearSearch, searchRetry]);

  const isInFolder = path.length > 1;

  const hasFolder = contents?.folders && contents?.folders.length > 0;
  const hasFiles = contents?.files && contents?.files.length > 0;
  const isEmpty = !hasFolder && !hasFiles;

  const activeSectionName = SECTIONS.find(s => s.id === section)?.name || "Sistema Gestión de Calidad";
  const isGlobalSearchActive = normalizedSearchTerm.length >= 2;

  const handleOpenSearchFolder = (folder: ISearchFolderResult) => {
    navigateToSearchTarget(folder.section, folder.breadcrumb, {
      id: folder.id,
      name: folder.name,
    });
    setSearchTerm("");
  };

  const handleOpenSearchFileFolder = (file: ISearchFileResult) => {
    const parentFolder = file.breadcrumb[file.breadcrumb.length - 1];
    navigateToSearchTarget(
      file.section,
      file.folderId === null ? [] : file.breadcrumb.slice(0, -1),
      file.folderId === null
        ? null
        : { id: file.folderId, name: parentFolder?.name ?? "Carpeta" }
    );
    setSearchTerm("");
  };

  return (
    <div>
      <div className="bg-slate-200 dark:bg-gray-900 md:-mx-4 md:-mt-4 md:px-4 md:pt-4">
        <ModalSection
          title={activeSectionName}
          breadcrumb={[{ label: "Inicio", path: "/home" }]}
        />

        {/* Pestañas de navegación entre secciones */}
        <div className="flex overflow-x-auto border-b border-gray-300 bg-gray-200 px-4 dark:border-gray-700 dark:bg-gray-900 md:-mx-4 md:px-8">
          {SECTIONS.map(sec => (
            <button
              key={sec.id}
              title={sec.name}
              aria-label={sec.name}
              className={`shrink-0 border-b-2 px-4 py-3 text-x font-medium transition-colors ${section === sec.id
                ? "border-blue-400 text-blue-500 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white"
              }`}
              onClick={() => {
                setSearchTerm("");
                setExpandAll(true);
                setSection(sec.id);
              }}
            >
              {sec.shortName}
            </button>
          ))}
        </div>
      </div>
      <section className="container-tabla bg-gray-50 px-4 py-5 dark:bg-gray-900 sm:px-6 md:-mx-4 md:px-8">
          <section className="mb-4 flex flex-wrap items-center justify-between gap-3 header-tabla">
            <h2 className={`text-xl font-semibold ${isGlobalSearchActive ? "text-teal-700 dark:text-teal-300" : "text-gray-900 dark:text-gray-100"}`}>
              {isGlobalSearchActive ? "Búsqueda global" : "Carpetas y archivos"}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Buscar carpetas y archivos..."
                  aria-label="Buscar carpetas y archivos en las cuatro áreas"
                  className="h-9 w-64 rounded-lg border border-gray-200 bg-gray-200 pl-9 pr-9 text-xs text-gray-900 outline-none transition placeholder:text-gray-700 focus:border-[#008d93] focus:ring-2 focus:ring-[#008d93]/15 [&::-webkit-search-cancel-button]:hidden dark:border-gray-800 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-200 dark:focus:border-[#008d93] dark:focus:ring-[#008d93]/15"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setSearchTerm("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-gray-100"
                    aria-label="Limpiar búsqueda"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              {!isInFolder && !searchTerm.trim() && (
                <Button
                  type="button"
                  onClick={() => setExpandAll(!expandAll)}
                >
                  {expandAll ? "Colapsar todo" : "Expandir todo"}
                </Button>
              )}
              {!isGlobalSearchActive && [4, 1].includes(Number(rol)) && <DropDownManu isInFolder={isInFolder} />}
            </div>
          </section>
          {!isGlobalSearchActive && isInFolder && (
            <div className="mb-3 rounded-lg border border-gray-200 bg-gray-200 px-4 py-2 dark:border-gray-700 dark:bg-gray-700">
              <BreadCrumb path={path} onNavigate={navigateBackToFolder} />
            </div>
          )}
          {isGlobalSearchActive ? (
            <GlobalSearchResultsView
              query={normalizedSearchTerm}
              results={searchResults}
              isSearching={isSearching}
              error={searchError}
              onOpenFolder={handleOpenSearchFolder}
              onOpenFileFolder={handleOpenSearchFileFolder}
              onRetry={() => setSearchRetry((retry) => retry + 1)}
            />
          ) : isLoading ? (
            <div className="relative min-h-48"><LoadingSpinner duration={3000} /></div>
          ) : error ? (
            <div className="flex justify-center py-8 text-lg text-red-600">{error}</div>
          ) : isEmpty ? (
            <p className="py-8 text-center text-xl text-gray-500 dark:text-gray-100">
              Esta carpeta está vacía.
            </p>
          ) : (
            <div className="grid grid-cols-1">
              {hasFolder && (
                <FolderList
                  folders={contents?.folders || []}
                  isInFolder={isInFolder}
                  searchTerm=""
                  expandAll={expandAll}
                />
              )}
              {hasFolder && hasFiles && <hr className="my-6 border-slate-200 dark:border-gray-600" />}
              {hasFiles && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <DocumentDuplicateIcon className="h-5 w-5 text-teal-700 dark:text-teal-700" />
                    <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Archivos:</h2>
                  </div>
                  <FileList files={contents?.files || []} />
                </div>
              )}
            </div>
          )}
        </section>
    </div>
  );
};

export default FileManager;
