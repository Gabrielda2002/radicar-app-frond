import { useEffect } from "react";
import { io } from "socket.io-client";
import { useStoreTurnoTv } from "../store/useStoreTurnoTv";
import { getTurnoSocketOrigin } from "../utils/turnoSocketOrigin";
import { useTurnoTvAudio } from "./useTurnoTvAudio";

interface TurnoTvCallEvent {
  turnoId: number;
  floorId: number | null;
  ticketCode: string;
  moduloCode?: string;
  moduloName?: string;
  callCount: number;
  calledAt: string;
}

const formatModuloSpeech = (moduloName?: string, moduloCode?: string) => {
  const name = moduloName?.trim();
  if (name) {
    return /^(m[oó]dulo|ventanilla|consultorio|sala)/i.test(name)
      ? name
      : `Módulo ${name}`;
  }
  const code = moduloCode?.trim();
  return code ? `Módulo ${code}` : "Módulo de atención";
};

export const useTurnoTvLive = (slug: string, floorId?: string, tvRoom?: string) => {
  const { load, setIsLiveConnected } = useStoreTurnoTv();
  const audio = useTurnoTvAudio(floorId === undefined ? slug : `${slug}/${floorId}`);
  const { enqueueSpeech } = audio;

  useEffect(() => {
    if (!slug || !tvRoom) return;
    const socket = io(getTurnoSocketOrigin(), {
      transports: ["websocket", "polling"],
    });
    const scope = floorId === undefined ? null : Number(floorId);
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void load(slug, floorId), 100);
    };
    const handleEvent = (event?: { floorId?: number | null }) => {
      if (event && (event.floorId ?? null) === scope) refresh();
    };
    const handleCall = (event?: TurnoTvCallEvent) => {
      if (!event || (event.floorId ?? null) !== scope) return;
      refresh();
      if (!event.ticketCode || !event.calledAt) return;
      const code = event.ticketCode.replace(/-/g, " ");
      const module = formatModuloSpeech(event.moduloName, event.moduloCode);
      enqueueSpeech(
        `${event.turnoId}_${event.callCount}_${event.calledAt}`,
        `Turno ${code}, pasar a ${module}`,
      );
    };
    const markOffline = () => setIsLiveConnected(false);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };

    socket.on("connect", () => {
      socket.emit("join", tvRoom);
      setIsLiveConnected(true);
      refresh();
    });
    socket.on("disconnect", markOffline);
    socket.on("connect_error", markOffline);
    socket.on("turno:llamado", handleCall);
    socket.on("turno:rellamado", handleCall);
    socket.on("turno:retirado", handleEvent);
    socket.on("turno:actualizado", handleEvent);
    socket.on("cola:actualizada", handleEvent);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.clearTimeout(timer);
      socket.removeAllListeners();
      socket.disconnect();
      setIsLiveConnected(false);
    };
  }, [slug, floorId, tvRoom, load, setIsLiveConnected, enqueueSpeech]);

  return audio;
};
