import { Copy, Link2, MonitorSmartphone } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import Button from "@/components/common/Ui/Button";
import Input from "@/components/common/Ui/Input";
import Select from "@/components/common/Ui/Select";
import { useStoreTurnoFloors } from "../store/useStoreTurnoFloors";

interface TurnoPublicLinksProps {
  slug: string;
  headquarterId: number;
  isFloorRoutingEnabled: boolean;
}

const TurnoPublicLinks = ({ slug, headquarterId, isFloorRoutingEnabled }: TurnoPublicLinksProps) => {
  const origin = window.location.origin;
  const [selectedId, setSelectedId] = useState("");
  const floors = useStoreTurnoFloors((state) => state.floors[headquarterId]?.data);
  const floor = floors?.find(({ id }) => String(id) === selectedId);
  const tvQuery = isFloorRoutingEnabled && floor ? `?floorId=${floor.id}` : "";
  const encodedSlug = encodeURIComponent(slug);
  const links = [
    {
      key: "request",
      label: "Solicitud de turno",
      description: "Enlace público para que el paciente solicite su turno.",
      url: `${origin}/turnos/sede/${encodedSlug}`,
    },
    {
      key: "atril",
      label: "Atril de turnos",
      description: "Enlace para emitir turnos desde el equipo fijo de la sede.",
      url: `${origin}/turnos/atril/${encodedSlug}`,
    },
    {
      key: "tv",
      label: "Pantalla de sala",
      description: "Enlace público para mostrar los turnos llamados.",
      url: `${origin}/turnos/tv/${encodedSlug}${tvQuery}`,
    },
    {
      key: "tv-lite",
      label: "Pantalla de sala Lite",
      description: "Versión compatible con navegadores de televisores antiguos.",
      url: `${origin}/turnos/tv-lite/${encodedSlug}${tvQuery}`,
    },
  ].filter(
    ({ key }) =>
      key === "request" ||
      key === "atril" ||
      !isFloorRoutingEnabled ||
      Boolean(floor),
  );

  const handleCopy = async (label: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(`Enlace de ${label.toLowerCase()} copiado`);
    } catch {
      toast.warning(
        "No se pudo copiar automáticamente. Selecciona el enlace y cópialo manualmente.",
      );
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white dark:bg-gray-800 p-4 dark:border-gray-700">
      <div className="flex items-center gap-2">
        <Link2
          className="h-5 w-5 text-color dark:text-teal-300"
          aria-hidden="true"
        />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Enlaces públicos de la sede
        </h3>
      </div>
      {isFloorRoutingEnabled ? (
        <div className="space-y-1">
          <label htmlFor="turno-tv-floor" className="text-sm font-medium">Piso de la pantalla</label>
          <Select id="turno-tv-floor" options={(floors ?? []).map(({ id, name }) => ({ value: id, label: name }))} placeholder="Selecciona un piso para ver sus enlaces de TV" value={floor ? selectedId : ""} onChange={(event) => setSelectedId(event.target.value)} />
        </div>
      ) : null}
      {links.map((link) => (
        <div key={link.key} className="space-y-2">
          <p className="text-sm font-medium text-slate-700 dark:text-gray-200">
            {link.label}
          </p>
          <p className="text-xs text-slate-500 dark:text-gray-400">
            {link.description}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <Input
              name={`public-link-${link.key}`}
              aria-label={`Enlace de ${link.label.toLowerCase()}`}
              readOnly
              value={link.url}
              className="text-sm"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleCopy(link.label, link.url)}
              icon={<Copy className="h-4 w-4" aria-hidden="true" />}
              className="shrink-0"
            >
              Copiar
            </Button>
          </div>
        </div>
      ))}
      <p className="flex items-start gap-2 text-xs text-slate-500 dark:text-gray-400">
        <MonitorSmartphone
          className="mt-0.5 h-4 w-4 shrink-0"
          aria-hidden="true"
        />
        Los enlaces cambian si editas el slug de la sede.
      </p>
    </section>
  );
};

export default TurnoPublicLinks;
