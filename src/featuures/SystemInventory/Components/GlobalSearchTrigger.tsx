import React from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { X } from "lucide-react";

interface GlobalSearchTriggerProps {
  value: string;
  onChange: (value: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const GlobalSearchTrigger: React.FC<GlobalSearchTriggerProps> = ({
  value,
  onChange,
  inputRef,
}) => {
  return (
    <div className="relative">
      <MagnifyingGlassIcon
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar en inventario..."
        aria-label="Buscar en todo el inventario"
        className="h-9 w-64 rounded-lg border border-gray-200 bg-gray-200 pl-9 pr-14 text-xs text-gray-900 outline-none transition placeholder:text-gray-700 focus:border-[#008d93] focus:ring-2 focus:ring-[#008d93]/15 [&::-webkit-search-cancel-button]:hidden dark:border-gray-800 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-200 dark:focus:border-[#008d93] dark:focus:ring-[#008d93]/15"
      />
      {value ? (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChange("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-gray-400 hover:bg-gray-300 hover:text-gray-700 dark:hover:bg-gray-600 dark:hover:text-gray-100"
          aria-label="Limpiar búsqueda"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded bg-white/70 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          Ctrl+K
        </kbd>
      )}
    </div>
  );
};

export default GlobalSearchTrigger;
