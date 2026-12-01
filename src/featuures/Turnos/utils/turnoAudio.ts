let audioContextInstance: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioContextInstance || audioContextInstance.state === "closed") {
    audioContextInstance = new AudioCtx();
  }
  return audioContextInstance;
};

export const unlockAudio = async (): Promise<boolean> => {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }
  return ctx.state === "running";
};

export const playTurnoChime = (): boolean => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined);
    }
    const now = ctx.currentTime;

    // Primer tono: 880 Hz (A5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(880, now);
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.38);

    // Segundo tono: 1320 Hz (E6)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1320, now + 0.16);
    gain2.gain.setValueAtTime(0.0001, now + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.28, now + 0.19);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.16);
    osc2.stop(now + 0.7);
    return true;
  } catch (error) {
    console.error("Error al reproducir sonido de turno:", error);
    return false;
  }
};

type ReportClip = (message: string, finished?: boolean) => void;

export const startAudioClip = (url: string, report: ReportClip) => {
  let stopped = false;
  let source: AudioBufferSourceNode | undefined;
  let timeout: number | undefined;

  const stop = () => {
    stopped = true;
    window.clearTimeout(timeout);
    if (source) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // El nodo pudo haber terminado antes de detenerlo.
      }
      source.disconnect();
      source = undefined;
    }
  };

  const run = async () => {
    try {
      const unlocked = await unlockAudio();
      if (!unlocked) {
        report("No se pudo activar el audio del navegador", true);
        return;
      }

      report("Clip solicitado");
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`respuesta HTTP ${response.status}`);
      }

      const data = await response.arrayBuffer();
      const ctx = getAudioContext();
      if (!ctx) {
        throw new Error("AudioContext no disponible");
      }

      const buffer = await ctx.decodeAudioData(data);
      if (stopped) return;

      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        window.clearTimeout(timeout);
        report("El clip terminó", true);
      };
      timeout = window.setTimeout(
        () => {
          report("El clip no confirmó el fin", true);
          stop();
        },
        Math.ceil((buffer.duration + 5) * 1000),
      );
      source.start();
      report("Clip iniciado");
    } catch (error) {
      if (stopped) return;
      report(
        `No se pudo reproducir el clip: ${
          error instanceof Error ? error.message : "error desconocido"
        }`,
        true,
      );
    }
  };

  void run();
  return stop;
};

export const vibrateDevice = (
  pattern: number[] = [200, 100, 200, 100, 200],
): void => {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignorar error si el dispositivo no soporta vibración
    }
  }
};
