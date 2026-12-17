import React, { useState } from "react";
import clsx from "clsx";
import { Menu, MenuButton } from "@headlessui/react";
import { NavLink } from "react-router-dom";
import type { UserNavigationItem } from "../types/navigation.types";
import { useAuth } from "@/context/authContext";
import Button from "@/components/common/Ui/Button";

interface UserMenuProps {
  items: UserNavigationItem[];
  theme: "light" | "dark";
  avatarUrl: string;
  userIconUrl: string;
  buttonClassName?: string;
  itemsClassName?: string;
  onOpen?: () => void;
}

const itemClasses = (theme: "light" | "dark", withPadding = "ps-2") =>
  `block py-2 ${withPadding} text-sm w-full text-left transition-colors duration-300 ${
    theme === "dark"
      ? "text-gray-200 hover:bg-gray-600 hover:text-white"
      : "text-gray-700 hover:bg-blue-100 hover:text-gray-900"
  }`;

export const UserMenu: React.FC<UserMenuProps> = ({
  items,
  theme,
  avatarUrl,
  buttonClassName,
  itemsClassName,
  onOpen,
}) => {
  const [openSubmenuIndex, setOpenSubmenuIndex] = useState<number | null>(null);
  const { user: userLocal } = useAuth();

  const toUpperCamelCase = (str: string) =>
    str
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const userName = userLocal ? toUpperCamelCase(userLocal.name) : "";
  const userRol = userLocal ? userLocal.rol : "";

  const toggleSubmenu = (index: number) => {
    setOpenSubmenuIndex(openSubmenuIndex === index ? null : index);
  };

  const renderSubItem = (subItem: NonNullable<UserNavigationItem["submenu"]>[number]) => {
    const classes = itemClasses(theme, "ps-4");
    if (subItem.action) {
      return (
        <button onClick={subItem.action} className={classes}>
          {subItem.name}
        </button>
      );
    }
    if (subItem.href?.startsWith("http")) {
      return (
        <a href={subItem.href} className={classes}>
          {subItem.name}
        </a>
      );
    }
    return (
      <NavLink to={subItem.href ?? "/"} className={classes}>
        {subItem.name}
      </NavLink>
    );
  };

  const renderMenuItem = (item: UserNavigationItem, index: number) => {
    const hasSubmenu = item.submenu && item.submenu.length > 0;

    if (hasSubmenu) {
      return (
        <div key={item.name}>
          <button
            onClick={() => toggleSubmenu(index)}
            className={`flex justify-between items-center py-2 ps-2 pe-2 text-sm w-full text-left transition-colors duration-300 ${
              theme === "dark"
                ? "text-gray-200 hover:bg-gray-600 hover:text-white"
                : "text-gray-700 hover:bg-blue-100 hover:text-gray-900"
            }`}
          >
            <span>{item.name}</span>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                openSubmenuIndex === index ? "rotate-90" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {openSubmenuIndex === index && (
            <div className={`${theme === "dark" ? "bg-gray-700" : "bg-gray-50"} pl-4`}>
              {item.submenu?.map((subItem, subIndex) => (
                <Menu.Item key={`${item.name}-${subIndex}`}>
                  {renderSubItem(subItem)}
                </Menu.Item>
              ))}
            </div>
          )}
        </div>
      );
    }

    const classes = itemClasses(theme);
    return (
      <Menu.Item key={item.name}>
        {item.action ? (
          <button onClick={item.action} className={classes}>
            {item.name}
          </button>
        ) : item.href?.startsWith("http") ? (
          <a href={item.href} className={classes}>
            {item.name}
          </a>
        ) : (
          <NavLink to={item.href ?? "/"} className={classes}>
            {item.name}
          </NavLink>
        )}
      </Menu.Item>
    );
  };

  return (
    <Menu as="div" className="relative">
      <MenuButton
        as={Button}
        variant="secondary"
        size="xs"
        className={clsx("h-9 lg:h-12 gap-1.5 lg:gap-2", buttonClassName)}
        aria-label="Menú de usuario"
        onClick={onOpen}
      >
        <div className="text-right">
          <p className="text-xs lg:text-sm font-medium leading-tight">{userName}</p>
          <p className="text-[11px] lg:text-xs text-gray-400 leading-tight">{userRol}</p>
        </div>
        <img alt="Profile" src={avatarUrl} className="object-cover w-7 h-7 lg:w-8 lg:h-8 rounded-full" />
      </MenuButton>

      <Menu.Items
        modal={false}
        className={`${theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"} rounded-2xl border shadow-lg ${
          itemsClassName ?? ""
        }`}
      >
        {items.map((item, index) => renderMenuItem(item, index))}
      </Menu.Items>
    </Menu>
  );
};

export default UserMenu;