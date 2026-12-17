import React, { useCallback, useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import { NavLink } from "react-router-dom";
import { useAuth } from "@/context/authContext";
import { useSidebar } from "@/context/sidebarContext";
import { useTheme } from "@/context/blackWhiteContext";
import { useUserProfile } from "@/context/userProfileContext";

// * Icons
import { PanelRightClose, PanelRightOpen } from "lucide-react";

// * Components
import NotificacionBell from "@/components/NotificationBell";
import SupportMenu from "../components/SupportMenu";
import NavBarSearch from "../components/NavBarSearch";
import UserMenu from "../components/UserMenu";
import MobileMenuContent from "../components/MobileMenuContent";
import ThemeToggle from "../components/ThemeToggle";
import SupportModal from "../components/SupportModal";

import HelpDesk from "@/featuures/HelpDesk/Components/ModalCreateTicket";

import ModalRequestPermission from "@/featuures/Permission/components/ModalRequestPermission";
import MyRequestsPermissions from "@/featuures/Permission/components/ModalMyRequestsPermissions";

import { SUPPORT_LINKS } from "../config/navBarConfig";

import type { UserNavigationItem } from "../types/navigation.types";

import { api } from "@/utils/api-config";
import { useStorePermissions } from "@/featuures/Permission/store/useStorePermissions";

// * Assets
import userLogo from "/assets/user-logo.svg";
import defaultUserPicture from "/assets/icon-user.svg";
import logo from "@/assets/Layout/logo-navbar.png";
import Button from "@/components/common/Ui/Button";

const Navbar: React.FC = React.memo(() => {
  const { logout } = useAuth();
  const { isCollapsed, toggleSideBar } = useSidebar();
  const { userProfile } = useUserProfile();
  const { theme, toggleTheme } = useTheme();
  const { getMyRequests } = useStorePermissions();

  const [imageUrl, setImageUrl] = useState<string>(defaultUserPicture);

  const [isPermissionModalOpen, setIsPermissionModalOpen] =
    useState<boolean>(false);

  const [isMyPermissionsOpen, setIsMyPermissionsOpen] =
    useState<boolean>(false);

  const [isSupportMenuOpen, setIsSupportMenuOpen] = useState<boolean>(false);
  const [panelKeys, setPanelKeys] = useState({ support: 0, notifications: 0, profile: 0 });
  const closeOtherPanels = (active: "support" | "notifications" | "profile") =>
    setPanelKeys((prev) => ({
      support: active === "support" ? prev.support : prev.support + 1,
      notifications: active === "notifications" ? prev.notifications : prev.notifications + 1,
      profile: active === "profile" ? prev.profile : prev.profile + 1,
    }));

  const isDark = theme === "dark";

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");

    if (userData && userData.id) {
      const savedImage = Cookies.get(`profileImage_${userData.id}`);

      if (savedImage) {
        setImageUrl(savedImage);
      } else {
        setImageUrl(defaultUserPicture);
      }
    }
  }, [userProfile]);

  const handleToggleSidebar = useCallback(() => {
    toggleSideBar();
  }, [toggleSideBar]);

  const handleToggleTheme = useCallback(() => {
    toggleTheme();
  }, [toggleTheme]);

  const handleLogout = useCallback(() => {
    logout();
  }, [logout]);

  const handleOpenPermissionModal = useCallback(() => {
    setIsPermissionModalOpen(true);
  }, []);

  const handleClosePermissionModal = useCallback(() => {
    setIsPermissionModalOpen(false);
  }, []);

  const handleOpenMyPermissions = useCallback(() => {
    setIsMyPermissionsOpen(true);
    getMyRequests();
  }, [getMyRequests]);

  const handleCloseMyPermissions = useCallback(() => {
    setIsMyPermissionsOpen(false);
  }, []);

  const handleOpenSupportMenu = useCallback(() => {
    setIsSupportMenuOpen(true);
  }, []);

  const handleCloseSupportMenu = useCallback(() => {
    setIsSupportMenuOpen(false);
  }, []);

  const MoodleButtonAction = useCallback(async () => {
    try {
      const response = await api.get("/moodle/sso-token");

      if (response.status !== 200 && response.status !== 201) {
        throw new Error("Error generating SSO token");
      }

      const data = response.data;

      window.open(data.moodleUrl, "_blank");
    } catch (error) {
      console.log("Error generating SSO token:", error);
    }
  }, []);

  const userNavigation: UserNavigationItem[] = useMemo(
    () => [
      {
        name: "Perfil",
        href: "/perfil",
      },
      {
        name: "Permisos",
        submenu: [
          {
            name: "Solicitar Permiso",
            action: handleOpenPermissionModal,
          },
          {
            name: "Mis Solicitudes",
            action: handleOpenMyPermissions,
          },
        ],
      },
      {
        name: "Plataforma de Capacitación",
        action: MoodleButtonAction,
      },
      {
        name: "Configuración",
        href: "/configuration",
      },
      {
        name: "Cerrar Sesión",
        action: handleLogout,
      },
    ],
    [
      handleLogout,
      handleOpenPermissionModal,
      handleOpenMyPermissions,
      MoodleButtonAction,
    ]
  );

  const searchActions = useMemo(
    () => [
      {
        id: "request-permission",
        title: "Solicitar permiso",
        description: "Abrir el formulario para solicitar un permiso",
        keywords: ["permiso", "solicitud", "ausencia"],
        onSelect: handleOpenPermissionModal,
      },
      {
        id: "my-permission-requests",
        title: "Mis solicitudes de permiso",
        description: "Consultar las solicitudes de permiso enviadas",
        keywords: ["permiso", "mis solicitudes", "estado"],
        onSelect: handleOpenMyPermissions,
      },
      {
        id: "training-platform",
        title: "Plataforma de capacitación",
        description: "Abrir la plataforma de capacitación",
        keywords: ["moodle", "cursos", "formación", "capacitación"],
        onSelect: MoodleButtonAction,
      },
      {
        id: "support-links",
        title: "Enlaces de soporte",
        description: "Consultar recursos y herramientas de soporte",
        keywords: ["soporte", "ayuda", "recursos"],
        onSelect: handleOpenSupportMenu,
      },
    ],
    [handleOpenPermissionModal, handleOpenMyPermissions, MoodleButtonAction, handleOpenSupportMenu],
  );

  return (
    <>
      <header
        className={`
          sticky top-0 z-40 w-full
          border-b
          transition-colors duration-300
          ${isDark ? "bg-gray-900 border-gray-700" : "bg-white border-[#ccebec]"
          }
          shadow-[0_2px_12px_rgba(0,141,147,0.06)]
        `}
      >
        <div
          className="
            flex items-center justify-between
            w-full
            px-2 py-2
            md:px-3 md:py-2.5
            lg:px-5 lg:py-3
          "
        >
          <div className="flex items-center min-w-0 gap-1.5 md:gap-2 lg:gap-3">
            <Button
              variant="secondary"
              title="Abrir/Cerrar Sidebar"
              aria-label="Abrir/Cerrar Sidebar"
              onClick={handleToggleSidebar}
            >
              {isCollapsed ? (
                <PanelRightOpen className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <PanelRightClose className="w-5 h-5 md:w-6 md:h-6" />
              )}
            </Button>

            {/* Logo */}

            <NavLink
              to="/home"
              className="
                flex items-center
                transition-opacity duration-200
                hover:opacity-80
              "
            >
              <img
                src={logo || "/placeholder.svg"}
                className="object-contain w-8 h-8 md:w-10 md:h-10"
                alt="Logo"
                title="Inicio"
              />
            </NavLink>
          </div>

          <div className="flex min-w-0 flex-1 items-center">
            <NavBarSearch actions={searchActions} />
          </div>

          <MobileMenuContent
            theme={theme as "light" | "dark"}
            items={userNavigation}
            avatarUrl={imageUrl || defaultUserPicture}
            userIconUrl={userLogo}
            onOpenSupport={handleOpenSupportMenu}
            onToggleTheme={handleToggleTheme}
          />          <div className="items-center justify-end hidden gap-0.5 lg:gap-2 md:flex">
            <ThemeToggle
              theme={theme as "light" | "dark"}
              onToggle={handleToggleTheme}
            />

            {/* Help desk */}

            <div className="flex items-center">
              <HelpDesk />
            </div>


            <div className="flex items-center">
              <SupportMenu
                key={panelKeys.support}
                onOpen={() => closeOtherPanels("support")}
                links={SUPPORT_LINKS}
                theme={theme as "light" | "dark"}
                buttonClassName="px-2 lg:px-3"
                itemsClassName="
                  absolute
                  right-0
                  origin-top-right
                  mt-2
                  z-50
                  w-60
                "
              />
            </div>

            <div className="flex items-center">
              <NotificacionBell
                key={panelKeys.notifications}
                onOpen={() => closeOtherPanels("notifications")}
              />
            </div>

            <div className="relative lg:ml-1">
              <UserMenu
                key={panelKeys.profile}
                onOpen={() => closeOtherPanels("profile")}
                items={userNavigation}
                theme={theme as "light" | "dark"}
                avatarUrl={imageUrl || defaultUserPicture}
                userIconUrl={userLogo}
                buttonClassName="px-2 lg:px-3"
                itemsClassName="
                  absolute
                  right-0
                  z-50
                  w-60
                  py-2
                  mt-2
                "
              />
            </div>
          </div>
        </div>
      </header>

      <ModalRequestPermission
        isOpen={isPermissionModalOpen}
        onClose={handleClosePermissionModal}
      />

      <MyRequestsPermissions
        isOpen={isMyPermissionsOpen}
        onClose={handleCloseMyPermissions}
      />

      <SupportModal
        isOpen={isSupportMenuOpen}
        isDark={isDark}
        links={SUPPORT_LINKS}
        onClose={handleCloseSupportMenu}
      />
    </>
  );
});

Navbar.displayName = "Navbar";

export default Navbar;