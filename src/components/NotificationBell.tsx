import React, { useState, useEffect, useRef } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import { useNotification } from "@/context/notificationContext.tsx";
import ModalServey from "@/featuures/HelpDesk/Components/ModalServey";
import { Bell, Check, ClipboardCheck, Clock, X } from "lucide-react";
import { formatInTimeZone } from "date-fns-tz";
import { useAuth } from "@/context/authContext";
import Button from "./common/Ui/Button";

const TICKET_TYPES = ["update_ticket", "new_ticket", "ticket"];

interface NotificationBellProps {
  onOpen?: () => void;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ onOpen }) => {
  const { notifications, unreadCount, markAsRead, subscribeToPushNotifications } =
    useNotification();

  const [isOpen, setIsOpen] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const { rol } = useAuth();

  const canMarkAsRead = [1, 17].includes(Number(rol));
  const unread = notifications.filter((n) => !n.isRead);

  const handleToggle = () => {
    if (!isOpen) onOpen?.();
    setIsOpen(!isOpen);
  };
  // Verificar si ya está suscrito a notificaciones push
  useEffect(() => {
    if (!("serviceWorker" in navigator && "PushManager" in window)) return;
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => setPushEnabled(!!subscription))
      .catch((error) => console.error("Error al verificar la suscripción push:", error));
  }, []);

  // Verificar si ya está suscrito a notificaciones push
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!notificationRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", handleClickOutside, true);
    return () => document.removeEventListener("pointerdown", handleClickOutside, true);
  }, []);

  const handleSubscribeToPush = async () => {
    if ("Notification" in window && (await Notification.requestPermission()) !== "granted") {
      console.log("Permiso para notificaciones denegado");
      return;
    }
    try {
      await subscribeToPushNotifications();
      setPushEnabled(true);
    } catch (error) {
      console.error("Error al suscribirse a las notificaciones:", error);
    }
  };

  return (
    <div className="relative" ref={notificationRef}>
      <Button
        variant="secondary"
        onClick={handleToggle}
        title="Notificaciones"
        aria-label="Notificaciones"
        size="xs"
        className="h-9 w-9 lg:h-12 lg:w-12"
      >
        <BellIcon className="w-5 h-5 lg:w-7 lg:h-7 animate-pulse md:animate-none" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 px-2 py-1 text-xs font-bold text-white bg-red-500 rounded-full">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="sidebar-scrollbar-scope absolute right-0 z-50 mt-3 w-95 max-w-[calc(100vw-1.5rem)] overflow-hidden bg-white border border-gray-200 rounded-2xl shadow-xl dark:bg-gray-900 dark:border-gray-700">
          <div className="flex items-center gap-2 px-4 py-3.5 border-b border-gray-100 dark:border-gray-800">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Notificaciones</h3>
            {unreadCount > 0 && (
              <span className="px-2 text-xs font-semibold text-blue-700 bg-blue-100 rounded-full dark:bg-blue-900/50 dark:text-blue-300">
                {unreadCount}
              </span>
            )}
            {canMarkAsRead && unread.length > 0 && (
              <button
                type="button"
                onClick={() => Promise.all(unread.map((n) => markAsRead(n.id)))}
                className="flex items-center gap-1 ml-auto text-xs font-medium text-left text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                <Check className="w-4 h-4" /> Marcar todo como leído
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar notificaciones"
              className={`p-1 text-gray-500 rounded-lg hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 ${canMarkAsRead && unread.length > 0 ? "" : "ml-auto"}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!pushEnabled && (
            <div className="flex items-center gap-3 px-3.5 py-3 m-4 mb-0 border border-gray-100 rounded-xl bg-gray-100 dark:border-gray-800 dark:bg-gray-800">
              <Bell className="w-5 h-5 text-blue-600 shrink-0 dark:text-blue-400" />
              <p className="text-xs text-gray-600 dark:text-gray-300">
                <span className="block text-sm font-semibold text-gray-900 dark:text-white">Mantente al día:</span>
                Activar notificaciones push
              </p>
              <button
                type="button"
                onClick={handleSubscribeToPush}
                className="px-3.5 py-1.5 ml-auto text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Activar
              </button>
            </div>
          )}

          <div className="sidebar-scrollbar mx-1.5 my-1.5 px-2.5 py-2.5 space-y-3 overflow-y-auto max-h-105">
            {unread.length === 0 && (
              <p className="py-8 text-sm text-center text-gray-500 dark:text-gray-400">No hay notificaciones</p>
            )}
            {unread.map((n) => (
              <div
                key={n.id}
                className="flex gap-3 p-4 border rounded-xl border-gray-100 bg-gray-100 dark:border-gray-800 dark:bg-gray-800"
              >
                <div className="flex items-center justify-center w-10 h-10 text-blue-700 bg-blue-100 rounded-full shrink-0 dark:bg-blue-900/50 dark:text-blue-300">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs text-gray-500 uppercase dark:text-gray-400">
                    {n.referenceType?.replace(/_/g, " ") || "General"}
                    <span className="w-2.5 h-2.5 bg-blue-600 rounded-full dark:bg-blue-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{n.title}</h4>
                  <p className="mt-1 text-sm text-gray-600 wrap-break-word dark:text-gray-300">{n.message}</p>
                  <p className="flex items-center gap-1.5 mt-2 text-xs text-gray-400">
                    <Clock className="w-3.5 h-3.5" />
                    {formatInTimeZone(n.createdAt, "America/Bogota", "dd/MM/yyyy • HH:mm")}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    {TICKET_TYPES.includes(n.referenceType || "") && <ModalServey idTicket={n.referenceId || 0} />}
                    {canMarkAsRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(n.id)}
                        aria-label="Marcar notificación como leída"
                        className="p-2 ml-auto text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-700"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;