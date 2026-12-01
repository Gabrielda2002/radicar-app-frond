import { useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useStoreTurnoTv } from "../store/useStoreTurnoTv";
import { useTurnoTvLive } from "../hooks/useTurnoTvLive";
import { TvHeader } from "../Components/Tv/TvHeader";
import { TvAudioDiagnostics } from "../Components/Tv/TvAudioDiagnostics";
import { TvOfflineBanner } from "../Components/Tv/TvOfflineBanner";
import { TvHighlightedTurn } from "../Components/Tv/TvHighlightedTurn";
import { TvRecentCalls } from "../Components/Tv/TvRecentCalls";
import { TvTurnList } from "../Components/Tv/TvTurnList";
import { TvWaitingState } from "../Components/Tv/TvWaitingState";

const TurnoTvPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const floors = params.getAll("floorId");
  const floorId = floors[0];
  const invalidFloor =
    floors.length > 1 ||
    (floorId !== undefined &&
      (!/^\d+$/.test(floorId) || !Number.isSafeInteger(Number(floorId)) || Number(floorId) <= 0));
  return <TurnoTvScreen
    key={JSON.stringify([slug, floorId, invalidFloor])}
    slug={slug ?? ""}
    floorId={floorId}
    invalidFloor={invalidFloor}
  />;
};

const TurnoTvScreen = ({ slug, floorId, invalidFloor }: {
  slug: string;
  floorId?: string;
  invalidFloor: boolean;
}) => {
  const {
    data: snapshot,
    error,
    isLoading,
    isLiveConnected,
    load,
    reset,
  } = useStoreTurnoTv();
  const data =
    !invalidFloor && snapshot?.headquarter.slug === slug &&
    (floorId === undefined ? snapshot.floor === null : snapshot.floor?.id === Number(floorId))
      ? snapshot
      : null;
  const isOutdated = Boolean(data && (!isLiveConnected || error));

  const audio = useTurnoTvLive(slug, floorId, data?.tvRoom);
  const { soundEnabled, toggleSound } = audio;

  useEffect(() => {
    if (slug && !invalidFloor) {
      void load(slug, floorId);
    }
    return () => {
      reset();
    };
  }, [slug, floorId, invalidFloor, load, reset]);

  if (invalidFloor || (error && !data)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <div className="max-w-md rounded-3xl border border-red-500/30 bg-slate-900 p-8 shadow-2xl">
          <AlertCircle
            className="mx-auto h-16 w-16 text-red-400"
            aria-hidden="true"
          />
          <h1 className="mt-4 text-2xl font-black text-white">
            No pudimos cargar la pantalla de la sede
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {invalidFloor ? "El enlace debe indicar un único floorId entero positivo." : error}
          </p>
          {!invalidFloor ? <button
            type="button"
            onClick={() => slug && void load(slug, floorId)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </button> : null}
        </div>
      </div>
    );
  }

  if (!data && (isLoading || slug)) {
    return (
      <div
        role="status"
        className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white"
      >
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        <p className="mt-6 text-xl font-bold tracking-wide text-slate-300">
          Cargando pantalla de turnos…
        </p>
      </div>
    );
  }

  const activeTurns = data?.activeTurns || [];
  const upcomingTurns = data?.upcomingTurns || [];
  const recentCalls = data?.recentCalls ?? [];
  const highlightedTurn = activeTurns.find((turn) => turn.status === "LLAMADO");
  const locationName = data?.floor
    ? `${data.headquarter.name} · ${data.floor.name}`
    : data?.headquarter.name;

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white selection:bg-emerald-500 selection:text-slate-950">
      <TvHeader
        headquarterName={locationName}
        isLiveConnected={isLiveConnected}
        isOutdated={isOutdated}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        diagnostics={
          <TvAudioDiagnostics
            lastCall={audio.lastCall}
            toneResult={audio.toneResult}
            voiceSteps={audio.voiceSteps}
            testTone={audio.testTone}
            testVoice={audio.testVoice}
          />
        }
      />

      <TvOfflineBanner isOutdated={isOutdated} />

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-5 lg:grid-rows-[minmax(min-content,1fr)_auto]">
        <div className="flex min-w-0 flex-col lg:col-span-3">
          {highlightedTurn ? (
            <TvHighlightedTurn turn={highlightedTurn} />
          ) : (
            <TvWaitingState />
          )}
        </div>

        <div className="flex min-w-0 flex-col lg:col-span-2">
          <TvRecentCalls calls={recentCalls} />
        </div>

        <div className="min-w-0 lg:col-span-full">
          <TvTurnList turns={upcomingTurns} />
        </div>
      </main>

      {!soundEnabled && (
        <aside
          aria-label="Aviso de sonido"
          className="border-t border-slate-800 bg-slate-900/60 px-4 py-3 text-center text-xs font-medium text-slate-400"
        >
          El audio está desactivado. Para escuchar los llamados por voz, pulsa
          el botón <strong className="text-amber-300">«Activar audio»</strong>{" "}
          en la barra superior.
        </aside>
      )}
    </div>
  );
};

export default TurnoTvPage;
