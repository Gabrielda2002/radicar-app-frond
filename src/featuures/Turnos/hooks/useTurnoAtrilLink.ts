import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ITurnoAtrilRequest,
  ITurnoAtrilState,
} from "@/models/ITurnosAtril";
import {
  fetchTurnoAtrilState,
  pollTurnoAtrilApproval,
  requestTurnoAtrilCode,
} from "../services/turnos-atril.service";
import { getTurnoError, getTurnoErrorStatus } from "../services/turnos.service";

export type TurnoAtrilLinkStatus =
  | "loading"
  | "requesting"
  | "waiting"
  | "linked"
  | "needs-code"
  | "blocked"
  | "error";

const POLL_INTERVAL_MS = 5000;

export const useTurnoAtrilLink = () => {
  const [status, setStatus] = useState<TurnoAtrilLinkStatus>("loading");
  const [headquarter, setHeadquarter] =
    useState<ITurnoAtrilState["headquarter"]>(null);
  const [request, setRequest] = useState<ITurnoAtrilRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const mountedRef = useRef(true);
  const loadingRef = useRef(false);
  const requestingRef = useRef(false);
  const pollingRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const requestCode = useCallback(async () => {
    if (requestingRef.current) return;
    requestingRef.current = true;
    setIsRequesting(true);
    setError(null);
    setPollError(null);
    setHeadquarter(null);
    setRequest(null);
    setStatus("requesting");
    try {
      const data = await requestTurnoAtrilCode();
      if (!mountedRef.current) return;
      setRequest(data);
      setStatus("waiting");
    } catch (requestError: unknown) {
      if (!mountedRef.current) return;
      setError(getTurnoError(requestError));
      setStatus("error");
    } finally {
      requestingRef.current = false;
      if (mountedRef.current) setIsRequesting(false);
    }
  }, []);

  const load = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setStatus("loading");
    setError(null);
    setPollError(null);
    setRequest(null);
    setHeadquarter(null);
    try {
      const state = await fetchTurnoAtrilState();
      if (!mountedRef.current) return;
      if (state.status === "LINKED") {
        setHeadquarter(state.headquarter);
        setStatus("linked");
        return;
      }
      await requestCode();
    } catch (stateError: unknown) {
      if (!mountedRef.current) return;
      setError(getTurnoError(stateError));
      setStatus("error");
    } finally {
      loadingRef.current = false;
    }
  }, [requestCode]);

  useEffect(() => {
    if (status !== "waiting" || !request?.code) return;
    const code = request.code;
    let cancelled = false;
    let timer: number | undefined;

    const schedule = () => {
      timer = window.setTimeout(() => {
        void tick();
      }, POLL_INTERVAL_MS);
    };

    async function tick() {
      if (cancelled) return;
      if (pollingRef.current) {
        schedule();
        return;
      }
      pollingRef.current = true;
      try {
        const state = await pollTurnoAtrilApproval(code);
        if (cancelled) return;
        if (state.status === "LINKED") {
          setHeadquarter(state.headquarter);
          setStatus("linked");
          setPollError(null);
          setRequest(null);
          return;
        }
        setPollError(null);
        schedule();
      } catch (pollFailure: unknown) {
        if (cancelled) return;
        const httpStatus = getTurnoErrorStatus(pollFailure);
        if (httpStatus === 400) {
          setRequest(null);
          void requestCode();
          return;
        }
        if (httpStatus === 403) {
          setRequest(null);
          setError(
            "La solicitud no corresponde a este equipo o el atril fue desvinculado. Genera un código nuevo.",
          );
          setStatus("needs-code");
          return;
        }
        if (httpStatus === 404) {
          setRequest(null);
          setError(
            "El código de solicitud no existe o dejó de ser válido. Genera uno nuevo.",
          );
          setStatus("needs-code");
          return;
        }
        if (httpStatus === 409) {
          setRequest(null);
          setError(
            "Este atril ya tiene una credencial emitida. Un administrador debe desvincularlo antes de vincularlo de nuevo.",
          );
          setStatus("blocked");
          return;
        }
        setPollError(getTurnoError(pollFailure));
        schedule();
      } finally {
        pollingRef.current = false;
      }
    }

    schedule();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [status, request?.code, requestCode]);

  return {
    status,
    headquarter,
    request,
    error,
    pollError,
    isRequesting,
    requestCode,
    restart: load,
  };
};
