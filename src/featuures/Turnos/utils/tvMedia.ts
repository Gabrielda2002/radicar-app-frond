export interface ITvMediaItem {
  id: string;
  title: string;
  src: string;
}

const backendUrl = (
  (import.meta.env.VITE_URL_BACKEND as string | undefined) ?? ""
).replace(/\/+$/, "");
const configuredMediaBase = (
  import.meta.env.VITE_TV_MEDIA_BASE_URL as string | undefined
)?.trim();
const mediaBaseUrl = (
  configuredMediaBase || `${backendUrl}/media/turnos`
).replace(/\/+$/, "");

export const TV_MEDIA_PLAYLIST: ITvMediaItem[] = [
  {
    id: "asistencia-consulta-sin-acompanante",
    title: "Asistencia a consulta sin acompañante",
    src: `${mediaBaseUrl}/asistencia-consulta-sin-acompanante.mp4`,
  },
  {
    id: "dia-mundial-salud-visual",
    title: "Día mundial de la salud visual",
    src: `${mediaBaseUrl}/dia-mundial-salud-visual.mp4`,
  },
  {
    id: "navidad-nordvital",
    title: "NordVital cuida la magia de la Navidad",
    src: `${mediaBaseUrl}/navidad-nordvital.mp4`,
  },
  {
    id: "rutas-de-atencion-en-salud",
    title: "Rutas de atención en salud",
    src: `${mediaBaseUrl}/rutas-de-atencion-en-salud.mp4`,
  },
  {
    id: "servicios-particulares",
    title: "Servicios particulares",
    src: `${mediaBaseUrl}/servicios-particulares.mp4`,
  },
  {
    id: "siau-coosalud",
    title: "SIAU Coosalud",
    src: `${mediaBaseUrl}/siau-coosalud.mp4`,
  },
  {
    id: "silencio-en-sala",
    title: "Silencio en sala",
    src: `${mediaBaseUrl}/silencio-en-sala.mp4`,
  },
];
