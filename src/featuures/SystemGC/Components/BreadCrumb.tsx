//*Fuctions
import React from "react";

//*Icons
import { HomeIcon } from "@heroicons/react/24/outline";
import { breadcrumbProps } from "../Types/IFileManager";

const BreadCrumb: React.FC<breadcrumbProps> = ({ path, onNavigate }) => {
  return (
    <>
      <nav aria-label="Ruta de carpetas" className="flex flex-wrap items-center gap-2 text-sm">
        {path.map((folder, index) => {
          const isCurrent = index === path.length - 1;
          const isHome = index === 0;

          return (
            <React.Fragment key={folder.id || folder.name}>
              {index > 0 && <span aria-hidden="true" className="text-blue-500">/</span>}
              <button
                onClick={() => onNavigate(folder.id)}
                className={`inline-flex items-center gap-2 font-medium transition-colors ${
                  isCurrent
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-700 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400"
                }`}
                disabled={isCurrent}
                aria-current={isCurrent ? "page" : undefined}
              >
                {isHome ? (
                  <HomeIcon className="h-4 w-4" aria-hidden="true" />
                ) : isCurrent ? (
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                ) : null}
                {folder.name}
              </button>
            </React.Fragment>
          );
        })}
      </nav>
    </>
  );
};

export default BreadCrumb;
