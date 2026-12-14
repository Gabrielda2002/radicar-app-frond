import { useEffect, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import logo from "@/assets/Layout/logo-navbar.png";

interface TvHeaderProps {
  headquarterName?: string;
  isLiveConnected: boolean;
  isOutdated: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  diagnostics: ReactNode;
}

export const TvHeader = ({
  headquarterName,
  isLiveConnected,
  isOutdated,
  soundEnabled,
  onToggleSound,
  diagnostics,
}: TvHeaderProps) => {
  const [timeString, setTimeString] = useState<string>("");
  const [dateString, setDateString] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString("es-CO", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }),
      );
      setDateString(
        now.toLocaleDateString("es-CO", {
          weekday: "long",
          day: "numeric",
          month: "short",
        }),
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-slate-900/90 px-3 py-2 backdrop-blur-sm md:flex-nowrap xl:gap-4 xl:px-5 xl:py-3 2xl:px-6 2xl:py-4">
      <div className="flex min-w-0 items-center gap-2.5 xl:gap-4">
        <img
          src={logo}
          alt="NordVital IPS"
          className="h-8 w-auto shrink-0 object-contain xl:h-10 2xl:h-12"
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-emerald-400 xl:text-xs">
            NordVital IPS · Sala de Espera
          </span>
          <h1 className="truncate text-base font-extrabold leading-tight text-white lg:text-xl xl:text-2xl">
            {headquarterName || "Sede de Atención"}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-nowrap xl:gap-4 2xl:gap-6">
        <div className="hidden text-right sm:block">
          <p className="font-mono text-base font-black leading-tight tracking-tight text-white lg:text-xl xl:text-2xl 2xl:text-3xl">
            {timeString}
          </p>
          <p className="text-[10px] font-medium capitalize leading-tight text-slate-400 xl:text-xs">
            {dateString}
          </p>
        </div>

        <div className="flex items-center gap-1.5 xl:gap-2">
          {isLiveConnected && !isOutdated ? (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-500/40 bg-emerald-950/70 px-2.5 py-1 text-xs font-bold text-emerald-300 xl:gap-2 xl:px-3.5 xl:py-1.5 xl:text-sm"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse xl:h-2.5 xl:w-2.5" />
              En vivo
            </span>
          ) : (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/40 bg-amber-950/70 px-2.5 py-1 text-xs font-bold text-amber-300 xl:gap-2 xl:px-3.5 xl:py-1.5 xl:text-sm"
            >
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse xl:h-2.5 xl:w-2.5" />
              Reconectando
            </span>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={
              soundEnabled
                ? "Desactivar anuncios de voz"
                : "Activar anuncios de voz"
            }
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition xl:gap-2 xl:px-3.5 xl:py-2 xl:text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 ${
              soundEnabled
                ? "border border-emerald-500/50 bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 focus:ring-emerald-500"
                : "bg-amber-400 text-slate-950 hover:bg-amber-300 focus:ring-amber-400 animate-bounce"
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2
                  className="h-3.5 w-3.5 xl:h-5 xl:w-5"
                  aria-hidden="true"
                />
                <span>Audio habilitado</span>
              </>
            ) : (
              <>
                <VolumeX
                  className="h-3.5 w-3.5 xl:h-5 xl:w-5"
                  aria-hidden="true"
                />
                <span>Activar audio</span>
              </>
            )}
          </button>
        </div>
        {diagnostics}
      </div>
    </header>
  );
};
