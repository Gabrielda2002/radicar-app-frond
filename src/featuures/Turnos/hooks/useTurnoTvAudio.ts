import { useCallback, useEffect, useRef, useState } from "react";
import {
  getTurnoAnnouncementUrls,
  playTurnoChime,
  startAudioSequence,
  unlockAudio,
} from "../utils/turnoAudio";

interface DiagnosticCall {
  key: string;
  slug: string;
  receivedAt: number;
  steps: string[];
}

interface AudioTask {
  key: string;
  ticketCode: string;
  announcementAudioUrl?: string | null;
}

export const useTurnoTvAudio = (slug: string) => {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [lastCall, setLastCall] = useState<DiagnosticCall | null>(null);
  const [toneResult, setToneResult] = useState("");
  const [voiceSteps, setVoiceSteps] = useState<string[]>([]);
  const soundEnabledRef = useRef(false);
  const activeAudio = useRef<"call" | "test" | null>(null);
  const queue = useRef<AudioTask[]>([]);
  const seen = useRef(new Map<string, number>());
  const timer = useRef<number | undefined>(undefined);
  const stopSequence = useRef<(() => void) | undefined>(undefined);

  const reportCall = useCallback((key: string, message: string) => {
    setLastCall((call) =>
      call?.key === key ? { ...call, steps: [...call.steps, message] } : call,
    );
  }, []);

  const processQueue = useCallback(function processQueue() {
    if (activeAudio.current) return;
    const task = queue.current.shift();
    if (!task) return;

    activeAudio.current = "call";
    playTurnoChime();
    timer.current = window.setTimeout(() => {
      const urls = getTurnoAnnouncementUrls(
        task.ticketCode,
        task.announcementAudioUrl,
      );
      stopSequence.current = startAudioSequence(urls, (message, finished) => {
        reportCall(task.key, message);
        if (finished) {
          timer.current = window.setTimeout(() => {
            activeAudio.current = null;
            processQueue();
          }, 400);
        }
      });
    }, 700);
  }, [reportCall]);

  const enqueueSpeech = useCallback(
    (
      key: string,
      ticketCode: string,
      announcementAudioUrl?: string | null,
    ) => {
      const now = Date.now();
      for (const [previousKey, timestamp] of seen.current) {
        if (now - timestamp > 60_000) seen.current.delete(previousKey);
      }
      if (seen.current.has(key)) return;
      seen.current.set(key, now);

      const enabled = soundEnabledRef.current;
      setLastCall({
        key,
        slug,
        receivedAt: now,
        steps: enabled
          ? [
              "Llamado recibido",
              announcementAudioUrl
                ? "Audio del destino disponible"
                : "Sin audio del destino: se anunciará solo el turno",
            ]
          : ["Llamado recibido", "Audio desactivado"],
      });
      if (!enabled) return;
      queue.current.push({ key, ticketCode, announcementAudioUrl });
      processQueue();
    },
    [processQueue, slug],
  );

  const stopAudio = useCallback(() => {
    window.clearTimeout(timer.current);
    stopSequence.current?.();
    stopSequence.current = undefined;
    queue.current = [];
    activeAudio.current = null;
  }, []);

  useEffect(
    () => () => {
      stopAudio();
      // El registro de duplicados no debe pasar a otra sede.
      seen.current.clear();
    },
    [slug, stopAudio],
  );

  const toggleSound = () => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (next) {
      void unlockAudio().catch(() => false);
      return;
    }
    if (activeAudio.current === "call" || queue.current.length > 0) {
      setLastCall((call) =>
        call
          ? { ...call, steps: [...call.steps, "Cola de audio detenida"] }
          : call,
      );
    }
    if (activeAudio.current === "test") {
      setVoiceSteps((steps) => [...steps, "Prueba detenida"]);
    }
    stopAudio();
  };

  const testTone = async () => {
    setToneResult("Preparando prueba de tono…");
    const unlocked = await unlockAudio().catch(() => false);
    setToneResult(
      unlocked && playTurnoChime()
        ? "Tono enviado a la salida de audio. Confirme si se escuchó."
        : "No se pudo iniciar el tono: audio no disponible o bloqueado.",
    );
  };

  const testVoice = () => {
    if (activeAudio.current === "test") return;
    if (activeAudio.current === "call") {
      setVoiceSteps([
        "Hay un anuncio o una prueba en curso. Intente de nuevo al terminar.",
      ]);
      return;
    }
    activeAudio.current = "test";
    setVoiceSteps([]);
    stopSequence.current = startAudioSequence(
      getTurnoAnnouncementUrls("G-001"),
      (message, finished) => {
        setVoiceSteps((steps) => [...steps, message]);
        if (finished) {
          timer.current = window.setTimeout(() => {
            activeAudio.current = null;
            processQueue();
          }, 0);
        }
      },
    );
  };

  return {
    soundEnabled,
    toggleSound,
    enqueueSpeech,
    testTone,
    testVoice,
    lastCall: lastCall?.slug === slug ? lastCall : null,
    toneResult,
    voiceSteps,
  };
};
