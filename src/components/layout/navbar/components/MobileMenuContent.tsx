import React from "react";
import { BookOpen } from "lucide-react";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";

import AccordionMenu from "./AccordionMenu";
import MobileMenuItem from "./MobileMenuItem";
import UserMenu from "./UserMenu";
import type { UserNavigationItem } from "../types/navigation.types";

interface MobileMenuContentProps {
  theme: "light" | "dark";
  items: UserNavigationItem[];
  avatarUrl: string;
  userIconUrl: string;
  onOpenSupport: () => void;
  onToggleTheme: () => void;
}

const MobileMenuContent: React.FC<MobileMenuContentProps> = ({
  theme,
  items,
  avatarUrl,
  userIconUrl,
  onOpenSupport,
  onToggleTheme,
}) => {
  const isDark = theme === "dark";

  return (
    <div className="flex items-center md:hidden">
      <AccordionMenu theme={theme}>
        <div className="py-3 space-y-2">
          <div className="px-4 py-2">
            <p className="text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
              Herramientas
            </p>
          </div>

          <div className="px-2">
            <MobileMenuItem
              icon={<BookOpen className="w-5 h-5" />}
              label="Soportes"
              onClick={onOpenSupport}
              theme={theme}
            />
          </div>

          <div
            className={`my-3 border-t ${
              isDark ? "border-gray-700" : "border-[#e2f1f1]"
            }`}
          />

          <div className="px-4 py-2">
            <p className="text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
              Configuración
            </p>
          </div>

          <div className="px-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className={`flex items-center w-full gap-3 px-4 py-3 rounded-xl border transition-all duration-200 ${
                isDark
                  ? "bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-700"
                  : "bg-white border-[#d8eeee] text-gray-700 hover:bg-[#effbfb] hover:border-[#b7e4e5] hover:text-[#008d93]"
              }`}
            >
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                  isDark ? "bg-gray-700" : "bg-[#effbfb]"
                }`}
              >
                {isDark ? (
                  <SunIcon className="w-5 h-5" />
                ) : (
                  <MoonIcon className="w-5 h-5" />
                )}
              </div>

              <span className="text-sm font-medium">
                {isDark ? "Modo Claro" : "Modo Oscuro"}
              </span>
            </button>
          </div>

          <div
            className={`my-3 border-t ${
              isDark ? "border-gray-700" : "border-[#e2f1f1]"
            }`}
          />

          <div className="px-4 py-2">
            <p className="text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
              Cuenta
            </p>
          </div>

          <div className="px-2">
            <UserMenu
              items={items}
              theme={theme}
              avatarUrl={avatarUrl}
              userIconUrl={userIconUrl}
              buttonClassName="w-full justify-between py-3"
              itemsClassName="relative w-full mt-2"
            />
          </div>
        </div>
      </AccordionMenu>
    </div>
  );
};

export default MobileMenuContent;
