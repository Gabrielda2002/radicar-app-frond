import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useStoreTurnoTicket } from "../store/useStoreTurnoTicket";
import { playTurnoChime, unlockAudio, vibrateDevice } from "../utils/turnoAudio";
import { getTurnoSocketOrigin } from "../utils/turnoSocketOrigin";

export const useTurnoTicketLive = (token: string) => {
  const { isLiveConnected, isOutdated, setIsLiveConnected, setIsOutdated, load } =
    useStoreTurnoTicket();
  const [soundEnabled, setSoundEnabled] = useState(false);
  const soundEnabledRef = useRef(false);

  const toggleSound = useCallback(() => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (next) void unlockAudio();
  }, []);

  useEffect(() => {
    if (!token) return;
    const socket = io(getTurnoSocketOrigin(), {
      transports: ["websocket", "polling"],
    });
    let refreshTimer: number | undefined;
    let lastCallAt = "";
    let lastCallCount = 0;
    const refresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => void load(token), 100);
    };
    const markOffline = () => {
      setIsLiveConnected(false);
      setIsOutdated(true);
    };
    const handleCall = ({ calledAt, callCount = 0 }: { calledAt?: string; callCount?: number } = {}) => {
      refresh();
      if (calledAt) {
        if (calledAt < lastCallAt || (calledAt === lastCallAt && callCount <= lastCallCount)) return;
        lastCallAt = calledAt;
        lastCallCount = callCount;
      }
      if (soundEnabledRef.current) playTurnoChime();
      vibrateDevice();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };

    socket.on("connect", () => {
      socket.emit("join", `ticket_${token}`);
      setIsLiveConnected(true);
      setIsOutdated(false);
      refresh();
    });
    socket.on("disconnect", markOffline);
    socket.on("connect_error", markOffline);
    socket.on("ticket:llamado", handleCall);
    socket.on("ticket:rellamado", handleCall);
    socket.on("ticket:actualizado", refresh);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.clearTimeout(refreshTimer);
      socket.removeAllListeners();
      socket.disconnect();
      setIsLiveConnected(false);
    };
  }, [token, load, setIsLiveConnected, setIsOutdated]);

  return { isLiveConnected, isOutdated, soundEnabled, toggleSound };
};
