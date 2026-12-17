import {
  Building2,
  Calendar,
  ContactRound,
  FileText,
  IdCard,
  Layers,
  Mail,
  MapPin,
  Network,
  Phone,
  Users,
} from "lucide-react";
import { FaTooth } from "react-icons/fa";
import { FormatDate } from "@/utils/FormatDate";
import { usePerfil } from "../hooks/UseProfile";
import ProfileField from "./ProfileField";

const InformationPerfil = () => {
  const { profile } = usePerfil();

  const managerFullName = [profile.managerName, profile.managerLastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  const isDentistryArea = (profile.area || "")
    .toLowerCase()
    .includes("odontolog");
  const AreaIcon = isDentistryArea ? FaTooth : Layers;

  return (
    <div className="rounded-2xl border border-gray-200/80 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <Users className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          Información Personal
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ProfileField
          icon={Mail}
          label="Email"
          value={profile.email || "No registrado"}
          title="Correo Electrónico"
        />

        <ProfileField
          icon={Phone}
          label="Teléfono"
          value={profile.phone ? profile.phone.toString() : "No registrado"}
          title="Número de Teléfono"
        />

        <ProfileField
          icon={IdCard}
          label="Documento"
          value={profile.dniNumber ? profile.dniNumber.toString() : "No registrado"}
          title="Número de Documento"
        />

        <ProfileField
          icon={Calendar}
          label="Inicio Contrato"
          value={FormatDate(profile.dateStartContract, false)}
          title="Fecha de Inicio de Contrato"
        />

        <ProfileField
          icon={FileText}
          label="Tipo Contrato"
          value={
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200 truncate">
              {profile.contractType || "No registrado"}
            </span>
          }
          title="Tipo de Contrato"
        />

        <ProfileField
          icon={AreaIcon}
          label="Área"
          value={
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 truncate">
              <AreaIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{profile.area || "No registrada"}</span>
            </span>
          }
          title="Área de Trabajo"
        />

        <ProfileField
          icon={ContactRound}
          label="Cargo"
          value={profile.position || "No registrado"}
          title="Cargo o Posición"
        />

        <ProfileField
          icon={Building2}
          label="Sede"
          value={profile.headquarters || "No registrada"}
          title="Sede de Trabajo"
        />

        <ProfileField
          icon={MapPin}
          label="Municipio"
          value={profile.municipality || "No registrado"}
          title="Municipio"
        />

        <ProfileField
          icon={Network}
          label="Jefe Inmediato"
          value={managerFullName || "No asignado"}
          title="Jefe Inmediato"
        />
      </div>
    </div>
  );
};

export default InformationPerfil;