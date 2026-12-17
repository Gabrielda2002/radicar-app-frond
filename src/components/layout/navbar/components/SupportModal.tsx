import React from "react";
import { BookOpen } from "lucide-react";

import type { SupportLink } from "../types/navigation.types";

interface SupportModalProps {
  isOpen: boolean;
  isDark: boolean;
  links: SupportLink[];
  onClose: () => void;
}

const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  isDark,
  links,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className={`relative z-10 w-full max-w-sm overflow-hidden rounded-2xl border shadow-2xl ${
          isDark ? "bg-gray-800 border-gray-700" : "bg-white border-[#ccebec]"
        }`}
      >
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isDark
              ? "bg-gray-800 border-gray-700"
              : "bg-[#effbfb] border-[#b7e4e5]"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center justify-center w-9 h-9 rounded-lg ${
                isDark ? "bg-gray-700 text-[#008d93]" : "bg-white text-[#008d93]"
              }`}
            >
              <BookOpen className="w-5 h-5" />
            </div>

            <div>
              <h3
                className={`text-base font-semibold ${
                  isDark ? "text-gray-100" : "text-gray-700"
                }`}
              >
                Enlaces de Soporte
              </h3>
              <p className="mt-0.5 text-xs text-gray-400">
                Recursos y herramientas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar soporte"
            className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
              isDark
                ? "text-gray-400 hover:bg-gray-700 hover:text-gray-200"
                : "text-gray-400 hover:bg-white hover:text-[#008d93]"
            }`}
          >
            <span className="text-xl leading-none">×</span>
          </button>
        </div>

        <div className="p-4">
          <div className="space-y-2">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className={`flex items-center w-full px-4 py-3 rounded-xl border transition-all duration-200 ${
                  isDark
                    ? "border-gray-700 text-gray-200 hover:bg-gray-700 hover:border-gray-600"
                    : "border-[#d8eeee] text-gray-700 hover:bg-[#effbfb] hover:border-[#b7e4e5] hover:text-[#008d93]"
                }`}
              >
                <span className="text-sm font-medium">{link.name}</span>
              </a>
            ))}
          </div>
        </div>

        <div
          className={`px-6 py-3 border-t ${
            isDark
              ? "bg-gray-800 border-gray-700"
              : "bg-[#f5fbfb] border-[#d8eeee]"
          }`}
        >
          <p className="text-xs text-gray-400">
            Selecciona una opción para continuar.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SupportModal;