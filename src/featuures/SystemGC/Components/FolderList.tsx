//*Fuctions and Hooks
import React, { useEffect, useMemo, useState } from "react";
import ItemMenu from "./ItemMenu";
import DepartmentSection from "./DepartmentSection";
import useFileManagerStore from "../Store/useFileManagerStore";

//*Icons
import { FolderIcon } from "@heroicons/react/24/outline";
import SuhIcon from "@/assets/sgc/suh/suh-icon.svg?react";
import SstIcon from "@/assets/sgc/suh/sst-icon.svg?react";
import InfIcon from "@/assets/sgc/suh/cdi-icon.svg?react";
import DtacionIcon from "@/assets/sgc/sgc/dot-icos.svg?react";
import MedicIcon from "@/assets/sgc/suh/capsule-icon.svg?react";
import PcpIcon from "@/assets/sgc/suh/hospital-icon.svg?react";
import DocIcon from "@/assets/sgc/suh/doc-icon.svg?react";
import PrcsIcon from "@/assets/sgc/cdi/loader.svg?react";
import StdIcon from "@/assets/sgc/cdi/book.svg?react";
import StaffIcon from "@/assets/sgc/cdi/staff-icon.svg?react";
import ProcssIcon from "@/assets/sgc/sgc/process.svg?react";
import PamecIcon from "@/assets/sgc/suh/face-mask.svg?react";
import { useAuth } from "@/context/authContext";
import { Folder } from "../Types/IFileManager";
import { getIconById } from "../constants/iconCatalog";
import { getFolderContent } from "@/utils/api-config";

interface FolderListProps {
  folders: Folder[];
  isInFolder: boolean;
  searchTerm: string;
  expandAll: boolean;
}

type IconComponent = React.ComponentType<{ className?: string }>;

const FolderList: React.FC<FolderListProps> = ({
  folders,
  isInFolder,
  searchTerm,
  expandAll,
}) => {
  const { rol } = useAuth();
  const { navigateToFolder, deleteItemById, section } = useFileManagerStore();
  const [fileCounts, setFileCounts] = useState<Record<string, number>>({});

  const visibleFolders = useMemo(() => {
    if (isInFolder || !searchTerm.trim()) return folders;
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
    return folders.filter((folder) => folder.name.toLocaleLowerCase().includes(normalizedSearch));
  }, [folders, isInFolder, searchTerm]);

  const visibleFoldersByDepartment = useMemo(() => {
    if (isInFolder) return null;
    const departments = new Map<number, { id: number; name: string; folders: Folder[] }>();

    visibleFolders.forEach((folder) => {
      const id = Number(folder.idDepartment);
      const name = folder.departmentRelation.name;
      const department = departments.get(id) ?? { id, name, folders: [] };
      department.folders.push(folder);
      departments.set(id, department);
    });

    return Array.from(departments.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [visibleFolders, isInFolder]);

  useEffect(() => {
    let isCurrent = true;
    Promise.all(visibleFolders.map(async (folder) => {
      try {
        const response = await getFolderContent(section || "sgc", folder.id.toString());
        return [folder.id.toString(), response.data.files.length] as const;
      } catch {
        return [folder.id.toString(), 0] as const;
      }
    })).then((counts) => {
      if (isCurrent) setFileCounts(Object.fromEntries(counts));
    });
    return () => {
      isCurrent = false;
    };
  }, [visibleFolders, section]);

  const getIconForFolderByName = (folderName: string): IconComponent | null => {
    if (section === "suh") {
      switch (folderName) {
        case "TALENTO HUMANO":
          return SuhIcon;
        case "INFRAESTRUCTURA":
          return InfIcon;
        case "DOTACION":
          return DtacionIcon;
        case "MEDICAMENTOS":
          return MedicIcon;
        case "PROCESOS PRIORITARIOS":
          return PcpIcon;
        case "HISTORIA CLINICA Y REGISTROS":
          return DocIcon;
        case "INTERDEPENDENCIA":
          return DocIcon;
        default:
          return SuhIcon;
      }
    } else if (section === "sst") {
      return SstIcon;
    } else if (section === "ci") {
      switch (folderName) {
        case "PROCEDIMIENTOS OPERATIVOS ESTANDAR":
          return PrcsIcon;
        case "NORMATIVIDAD LEGAL":
          return DocIcon;
        case "ESTUDIOS":
          return StdIcon;
        case "STAFF":
          return StaffIcon;
        default:
          return PrcsIcon;
      }
    } else if (section === "sgc") {
      switch (folderName) {
        case "MODELO DE ATENCION":
          return StaffIcon;
        case "POLITICAS":
          return DocIcon;
        case "PROCESOS":
          return ProcssIcon;
        case "PAMEC":
          return PamecIcon;
        default:
          return ProcssIcon;
      }
    } else {
      return SuhIcon;
    }
  };

  const getIconForFolder = (folder: Folder): IconComponent | null => {
    if (isInFolder) {
      return null;
    }
    if (folder.icon) {
      return getIconById(folder.icon);
    }
    return getIconForFolderByName(folder.name);
  };

  if (isInFolder) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {visibleFolders.map((folder) => {
          const CustomIcon = getIconForFolder(folder);

          return (
            <div
              key={folder.id}
              onClick={() => navigateToFolder(folder.id.toString(), folder.name)}
              className="group relative flex min-h-32 cursor-pointer flex-col overflow-visible rounded-xl border-gray-200 bg-white p-3 text-left shadow-md transition-all duration-200 hover:z-30 hover:border-teal-300 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:shadow-black/30 dark:hover:border-teal-400 dark:hover:bg-gray-800 dark:hover:shadow-black/50"
            >
              <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                {CustomIcon ? <CustomIcon className="h-6 w-6" /> : <FolderIcon className="h-6 w-6" />}
              </span>
              <span aria-hidden="true" className="pointer-events-none absolute right-3 top-10 z-0 text-gray-400 dark:text-gray-600">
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

              <p className="relative z-10 max-w-[calc(100%-3.5rem)] break-words text-sm font-medium leading-snug text-gray-900 dark:text-gray-300">{folder.name}</p>
              <p className={`relative z-10 mt-1 max-w-[calc(100%-3.5rem)] break-words text-xs font-normal ${fileCounts[folder.id.toString()] ? "text-color dark:text-color" : "text-gray-500 dark:text-gray-200"}`}>
                {fileCounts[folder.id.toString()] ?? 0} {fileCounts[folder.id.toString()] === 1 ? "archivo" : "archivos"}
              </p>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {visibleFoldersByDepartment && visibleFoldersByDepartment.length > 0 ? (
        visibleFoldersByDepartment.map((department) => (
            <DepartmentSection
              key={department.id}
              departmentName={department.name}
              departmentId={department.id}
              folders={department.folders}
              folderCount={department.folders.length}
              defaultExpanded={expandAll}
              getIconForFolder={getIconForFolder}
              fileCounts={fileCounts}
              rol={rol}
            />
          ))
      ) : (
        <div className="flex items-center justify-center p-8 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No hay carpetas disponibles</p>
        </div>
      )}
    </div>
  );
};

export default FolderList;
