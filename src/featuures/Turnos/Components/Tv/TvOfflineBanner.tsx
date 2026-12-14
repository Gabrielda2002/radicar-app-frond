import { WifiOff } from "lucide-react";

interface TvOfflineBannerProps {
  isOutdated: boolean;
}

export const TvOfflineBanner = ({ isOutdated }: TvOfflineBannerProps) => {
  if (!isOutdated) return null;

  return (
    <div
      role="status"
      className="flex shrink-0 items-center justify-center gap-2 bg-amber-500 px-3 py-1.5 text-center text-xs font-bold text-slate-950 shadow-md xl:gap-3 xl:px-4 xl:py-2.5 xl:text-sm"
    >
      <WifiOff className="h-4 w-4 shrink-0 xl:h-5 xl:w-5" aria-hidden="true" />
      <span>
        Conexión interrumpida con el servidor. Mostrando últimos turnos
        conocidos mientras se restablece la conexión…
      </span>
    </div>
  );
};
