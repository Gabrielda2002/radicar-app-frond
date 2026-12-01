import { useEffect } from "react";
import { io } from "socket.io-client";
import { useStoreTurnoAtencion } from "../store/useStoreTurnoAtencion";
import { getTurnoSocketOrigin } from "../utils/turnoSocketOrigin";

export const useTurnoAtencionLive = (headquarterId?: number, floorId?: number | null) => {
  const loadState = useStoreTurnoAtencion((state) => state.loadState);

  useEffect(() => {
    if (headquarterId === undefined || floorId === undefined) return;
    const socket = io(getTurnoSocketOrigin(), {
      transports: ["websocket", "polling"],
    });
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const { isLoading, isMutating } = useStoreTurnoAtencion.getState();
        if (isLoading || isMutating) refresh();
        else void loadState(true);
      }, 150);
    };
    const handleEvent = (event?: { floorId?: number | null }) => {
      if (floorId === null || event?.floorId === floorId) refresh();
    };

    socket.on("connect", () => {
      socket.emit("join", `sede_${headquarterId}`);
      refresh();
    });
    socket.on("cola:actualizada", handleEvent);
    socket.on("turno:llamado", handleEvent);
    socket.on("turno:rellamado", handleEvent);
    socket.on("turno:retirado", handleEvent);
    socket.on("turno:actualizado", handleEvent);

    return () => {
      window.clearTimeout(timer);
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [headquarterId, floorId, loadState]);
};
