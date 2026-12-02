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

const audioBufferCache = new Map<string, AudioBuffer>();

const loadAudioBuffer = async (
  ctx: AudioContext,
  url: string,
): Promise<AudioBuffer> => {
  const cached = audioBufferCache.get(url);
  if (cached) return cached;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`respuesta HTTP ${response.status} para ${url}`);
  }
  const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
  audioBufferCache.set(url, buffer);
  return buffer;
};

/**
 * Reproduce una secuencia de clips sin solaparlos.
 * Devuelve una función para detener la secuencia en curso.
 */
export const startAudioSequence = (
  urls: string[],
  report: ReportClip,
) => {
  let stopped = false;
  let source: AudioBufferSourceNode | undefined;
  let timeout: number | undefined;
  let settled = false;

  const finish = (message: string) => {
    if (settled || stopped) return;
    settled = true;
    window.clearTimeout(timeout);
    report(message, true);
  };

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

      const ctx = getAudioContext();
      if (!ctx) {
        throw new Error("AudioContext no disponible");
      }

      report(`Cargando ${urls.length} clip${urls.length === 1 ? "" : "s"}`);
      const buffers = await Promise.all(
        urls.map((url) => loadAudioBuffer(ctx, url)),
      );
      if (stopped) return;

      const duration = buffers.reduce((sum, buffer) => sum + buffer.duration, 0);
      timeout = window.setTimeout(
        () => {
          finish("La secuencia no confirmó el fin");
          stop();
        },
        Math.ceil((duration + 5) * 1000),
      );
      report("Secuencia iniciada");

      const playNext = (index: number) => {
        if (stopped) return;
        if (index >= buffers.length) {
          finish("La secuencia terminó");
          return;
        }

        source = ctx.createBufferSource();
        source.buffer = buffers[index];
        source.connect(ctx.destination);
        source.onended = () => {
          source?.disconnect();
          source = undefined;
          playNext(index + 1);
        };
        source.start();
      };
      playNext(0);
    } catch (error) {
      if (stopped) return;
      finish(
        `No se pudo reproducir la secuencia: ${
          error instanceof Error ? error.message : "error desconocido"
        }`,
      );
    }
  };

  void run();
  return stop;
};

export const getTurnoCodeClipUrls = (ticketCode: string): string[] => {
  const clean = ticketCode.toLowerCase().replace(/[^a-z0-9]/g, "");
  return [
    "/audio/turnos/turno.wav",
    ...Array.from(clean, (character) =>
      /\d/.test(character)
        ? `/audio/turnos/digito-${character}.wav`
        : `/audio/turnos/letra-${character}.wav`,
    ),
  ];
};

export const getTurnoAnnouncementUrls = (
  ticketCode: string,
  announcementAudioUrl?: string | null,
): string[] => [
  ...getTurnoCodeClipUrls(ticketCode),
  ...(announcementAudioUrl ? [announcementAudioUrl] : []),
];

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
