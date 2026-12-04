import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "@/components/common/Ui/Button";
import LoadingState from "@/components/common/LoadingState";
import TurnoPublicLayout from "../Components/TurnoPublicLayout";
import TurnoNotice from "../Components/TurnoNotice";
import TurnoAtrilWaiting from "../Components/TurnoAtrilWaiting";
import TurnoRequestSection from "../Components/TurnoRequestSection";
import { useTurnoAtrilLink } from "../hooks/useTurnoAtrilLink";
import { useTurnoRequestConfig } from "../hooks/useTurnoRequestConfig";

const TurnoAtrilLinked = ({
  slug,
  onCredentialLost,
}: {
  slug: string;
  onCredentialLost: () => void;
}) => {
  const { config, error, isLoading, reload } = useTurnoRequestConfig(slug);

  if (config)
    return (
      <TurnoRequestSection
        slug={slug}
        config={config}
        mode="atril"
        onCredentialLost={onCredentialLost}
      />
    );

  return (
    <section className="space-y-5 p-6 bg-white border border-slate-200 rounded-2xl dark:bg-gray-900 dark:border-gray-800">
      <h1 className="text-2xl font-medium">Atril de turnos</h1>
      {error ? (
        <>
          <TurnoNotice message={error} />
          <Button type="button" onClick={reload} isLoading={isLoading}>
            Volver a consultar la sede
          </Button>
        </>
      ) : (
        <LoadingState variant="section" label="Consultando la sede…" />
      )}
    </section>
  );
};

const TurnoAtrilPage = () => {
  const { slug = "" } = useParams();
  const {
    status,
    headquarter,
    request,
    error,
    pollError,
    isRequesting,
    requestCode,
    restart,
  } = useTurnoAtrilLink();

  useEffect(() => {
    void restart();
  }, [restart]);

  const wrongHeadquarter =
    status === "linked" &&
    headquarter !== null &&
    headquarter.slug !== slug;

  return (
    <TurnoPublicLayout>
      {status === "loading" ? (
        <section className="p-6 bg-white border border-slate-200 rounded-2xl dark:bg-gray-900 dark:border-gray-800">
          <LoadingState
            variant="section"
            label="Consultando la vinculación del atril…"
          />
        </section>
      ) : null}

      {status === "linked" && !headquarter ? (
        <section className="p-5 space-y-4 bg-white border border-slate-200 rounded-2xl dark:bg-gray-900 dark:border-gray-800 sm:p-6">
          <h1 className="text-2xl font-semibold">Atril de turnos</h1>
          <TurnoNotice message="El atril quedó aprobado sin una sede asociada. Vuelve a consultar la vinculación." />
          <Button type="button" variant="outline" onClick={() => void restart()}>
            Consultar nuevamente
          </Button>
        </section>
      ) : null}

      {wrongHeadquarter && headquarter ? (
        <section className="p-5 space-y-4 bg-white border border-slate-200 rounded-2xl dark:bg-gray-900 dark:border-gray-800 sm:p-6">
          <h1 className="text-2xl font-semibold">El atril está en otra sede</h1>
          <TurnoNotice
            message={`Este equipo está vinculado a ${headquarter.name}. Abre el enlace de esa sede para emitir turnos.`}
          />
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-color px-4 py-2 text-sm font-semibold text-white hover:bg-color/90"
            to={`/turnos/atril/${encodeURIComponent(headquarter.slug)}`}
          >
            Abrir atril de {headquarter.name}
          </Link>
        </section>
      ) : null}

      {status === "linked" && headquarter && !wrongHeadquarter ? (
        <TurnoAtrilLinked
          key={headquarter.slug}
          slug={headquarter.slug}
          onCredentialLost={requestCode}
        />
      ) : null}

      {status === "requesting" ||
      status === "waiting" ||
      status === "needs-code" ||
      status === "blocked" ||
      status === "error" ? (
        <TurnoAtrilWaiting
          status={status}
          request={request}
          error={error}
          pollError={pollError}
          isRequesting={isRequesting}
          onRequestCode={() => void requestCode()}
          onRetry={() => void restart()}
        />
      ) : null}
    </TurnoPublicLayout>
  );
};

export default TurnoAtrilPage;
