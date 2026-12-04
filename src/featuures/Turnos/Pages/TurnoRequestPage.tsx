import { useParams } from "react-router-dom";
import Button from "@/components/common/Ui/Button";
import LoadingState from "@/components/common/LoadingState";
import TurnoPublicLayout from "../Components/TurnoPublicLayout";
import TurnoNotice from "../Components/TurnoNotice";
import TurnoRequestSection from "../Components/TurnoRequestSection";
import { useTurnoRequestConfig } from "../hooks/useTurnoRequestConfig";

const TurnoRequestPage = () => {
  const { slug = "" } = useParams();
  const { config, error, isLoading, reload } = useTurnoRequestConfig(slug);

  return (
    <TurnoPublicLayout>
      {config ? (
        <TurnoRequestSection key={slug} slug={slug} config={config} />
      ) : (
        <section className="space-y-5 p-6 bg-white border border-slate-200 rounded-2xl dark:bg-gray-900 dark:border-gray-800">
          <h1 className="text-2xl font-medium">Solicita tu turno</h1>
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
      )}
    </TurnoPublicLayout>
  );
};

export default TurnoRequestPage;
