import { Clock } from "lucide-react";

export const TvWaitingState = () => {
  return (
    <section
      aria-label="En espera de llamados"
      className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-center shadow-xl backdrop-blur-sm xl:rounded-3xl xl:p-10 2xl:p-12"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-500/30 bg-emerald-950/40 text-emerald-400 xl:h-24 xl:w-24 2xl:h-28 2xl:w-28">
        <Clock
          className="h-7 w-7 animate-pulse xl:h-12 xl:w-12 2xl:h-14 2xl:w-14"
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-4 text-xl font-extrabold text-white xl:mt-6 xl:text-4xl 2xl:mt-8 2xl:text-5xl">
        En espera del próximo llamado
      </h2>

      <p className="mt-2 max-w-xl text-sm font-medium leading-relaxed text-slate-300 xl:mt-4 xl:text-xl 2xl:text-2xl">
        El turno que esté siendo llamado se destacará aquí automáticamente.
      </p>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3.5 py-1.5 text-xs font-semibold text-slate-300 xl:mt-6 xl:px-5 xl:py-2 xl:text-sm 2xl:mt-8">
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse xl:h-2.5 xl:w-2.5" />
        Sistema en espera de actividad
      </div>
    </section>
  );
};
