import React, { useCallback, useMemo } from "react";
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const pageNumbersToShow = 5; // Número de botones de página que se mostrarán
  const halfPageNumbers = Math.floor(pageNumbersToShow / 2);

  const getStartPage = useCallback(() => {
    if (totalPages <= pageNumbersToShow) {
      return 1;
    }
    if (currentPage <= halfPageNumbers) {
      return 1;
    }
    if (currentPage + halfPageNumbers >= totalPages) {
      return totalPages - pageNumbersToShow + 1;
    }
    return currentPage - halfPageNumbers;
  }, [currentPage, totalPages, halfPageNumbers]);

  const startPage = useMemo(() => getStartPage(), [getStartPage]);
  const endPage = useMemo(
    () => Math.min(startPage + pageNumbersToShow - 1, totalPages),
    [startPage, totalPages, pageNumbersToShow]
  );

  const handleClick = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        onPageChange(page);
      }
    },
    [onPageChange, totalPages]
  );

  const baseButton =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-semibold shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-color/40 disabled:pointer-events-none disabled:opacity-40";
  const navButton = `${baseButton} cursor-pointer border-gray-200 bg-gray-100 text-gray-700 hover:border-color hover:bg-color hover:text-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-color dark:hover:bg-color`;

  return (
    <nav
      aria-label="Paginación"
      className="mt-6 flex flex-wrap items-center justify-center gap-1.5"
    >
      <button
        title="Primero"
        aria-label="Primera página"
        type="button"
        className={navButton}
        onClick={() => handleClick(1)}
        disabled={currentPage === 1}
      >
        <ChevronDoubleLeftIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        title="Anterior"
        aria-label="Página anterior"
        type="button"
        className={navButton}
        onClick={() => handleClick(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      {Array.from(
        { length: endPage - startPage + 1 },
        (_, index) => startPage + index
      ).map((page) => (
        <button
          key={page}
          type="button"
          title={`Página ${page}`}
          aria-label={`Página ${page}`}
          aria-current={page === currentPage ? "page" : undefined}
          className={`${baseButton} cursor-pointer ${
            page === currentPage
              ? "border-color bg-color text-white"
              : "border-gray-200 bg-gray-100 text-gray-700 hover:border-color hover:text-color dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:text-white"
          }`}
          onClick={() => handleClick(page)}
        >
          {page}
        </button>
      ))}
      <button
        title="Siguiente"
        aria-label="Página siguiente"
        type="button"
        className={navButton}
        onClick={() => handleClick(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        title="Último"
        aria-label="Última página"
        type="button"
        className={navButton}
        onClick={() => handleClick(totalPages)}
        disabled={currentPage === totalPages}
      >
        <ChevronDoubleRightIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
};

export default Pagination;
