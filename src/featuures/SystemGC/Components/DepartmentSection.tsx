import React, { useState, useEffect } from "react";
import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { Folder } from "../Types/IFileManager";
import useFileManagerStore from "../Store/useFileManagerStore";
import ItemMenu from "./ItemMenu";
import { FolderIcon } from "@heroicons/react/24/outline";
import { Building2 } from "lucide-react";

interface DepartmentSectionProps {
  departmentName: string;
  departmentId: number;
  folders: Folder[];
  defaultExpanded?: boolean;
  folderCount: number;
  fileCounts: Record<string, number>;
  getIconForFolder: (folder: Folder) => React.ComponentType<{ className?: string }> | null;
  rol: string | null;
}

const DepartmentSection: React.FC<DepartmentSectionProps> = ({
  departmentName,
  folders,
  defaultExpanded = true,
  folderCount,
  getIconForFolder,
  fileCounts,
  rol,
}) => {
  const { navigateToFolder, deleteItemById } = useFileManagerStore();

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  useEffect(() => {
    setIsExpanded(defaultExpanded);
  }, [defaultExpanded]);

  return (
    <div className="mb-4 overflow-visible rounded-xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        className={`flex w-full items-center justify-between border-gray-200 px-5 py-3 text-left dark:border-gray-700 ${
          isExpanded
            ? "rounded-t-xl border-b bg-gray-300 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-700"
            : "rounded-xl bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700"
        }`}
      >
        <div className="flex items-center gap-2.5">
          {isExpanded ? (
            <ChevronDownIcon className="h-4 w-4 text-slate-500 transition-transform duration-300 dark:text-gray-300" />
          ) : (
            <ChevronRightIcon className="h-4 w-4 text-slate-500 transition-transform duration-300 dark:text-gray-300" />
          )}

          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
            <Building2 className="h-4 w-4 text-color dark:text-color" />
            {departmentName}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm font-semibold text-color shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:text-color dark:ring-gray-700">
            {folderCount} {folderCount === 1 ? "carpeta" : "carpetas"}
          </span>
        </div>
      </button>

      <div
        className={`transition-all duration-300 ease-in-out ${
          isExpanded ? "max-h-1250 opacity-100" : "max-h-0 overflow-hidden opacity-0"
        }`}
      >
        <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {folders.map((folder) => {
            const CustomIcon = getIconForFolder(folder);

            return (
              <div
                key={folder.id}
                onClick={() => navigateToFolder(folder.id.toString(), folder.name)}
                className="group relative flex min-h-28 cursor-pointer flex-col overflow-visible rounded-xl border-gray-200 bg-white p-3 text-left shadow-md transition-all duration-200 hover:z-30 hover:border-teal-300 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:shadow-gray-900 dark:hover:border-teal-400 dark:hover:bg-gray-800 dark:hover:shadow-gray-700"
              >
                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                  {CustomIcon ? <CustomIcon className="h-6 w-6" /> : <FolderIcon className="h-6 w-6" />}
                </span>
                <span aria-hidden="true" className="pointer-events-none absolute right-3 top-11 z-0 text-gray-400 dark:text-gray-600">
                  {CustomIcon ? <CustomIcon className="h-12 w-12" /> : <FolderIcon className="h-12 w-12" />}
                </span>

                  {[1, 4].includes(Number(rol)) && (
                    <div
                    className="absolute right-3 top-3 z-20"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ItemMenu
                        onDelete={() => deleteItemById(folder.id.toString(), "carpetas")}
                        itemName={folder.name}
                        itemType="carpetas"
                        itemId={folder.id.toString()}
                        nameItemOld={folder.name}
                        currentIcon={folder.icon ?? null}
                      />
                    </div>
                  )}

                <p className="relative z-10 max-w-[calc(100%-3.5rem)] wrap-break-word text-sm font-medium leading-snug text-gray-900 dark:text-gray-300">{folder.name}</p>
                <p className={`relative z-10 mt-1 max-w-[calc(100%-3.5rem)] wrap-break-word text-xs font-normal ${fileCounts[folder.id.toString()] ? "text-color dark:text-color" : "text-gray-500 dark:text-gray-200"}`}>
                  {fileCounts[folder.id.toString()] ?? 0} {fileCounts[folder.id.toString()] === 1 ? "archivo" : "archivos"}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DepartmentSection;
