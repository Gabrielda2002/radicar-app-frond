import { lazy, Suspense } from "react";
import { UserRound } from "lucide-react";
import BuscadorPaciente from "@/components/common/BuscadorPaciente";
import type { IPacientes } from "@/models/IPacientes";

const ModalPatient = lazy(
  () => import("@/featuures/Patient/Components/ModalPatient"),
);

interface SeccionPacienteEncuestaProps {
  onPatientFound: (patient: IPacientes) => void;
  onPatientCleared?: () => void;
  disabled?: boolean;
}

const SeccionPacienteEncuesta: React.FC<SeccionPacienteEncuestaProps> = ({
  onPatientFound,
  onPatientCleared,
  disabled = false,
}) => (
  <section className="rounded-xl bg-white p-6 shadow-sm dark:bg-gray-800">
    <BuscadorPaciente
      onPatientFound={onPatientFound}
      onPatientCleared={onPatientCleared}
      disabled={disabled}
      patientResultClassName="relative overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-800"
      renderPatientInfo={(patient) => (
        <div>
          <header className="flex min-h-20.5 flex-wrap items-center justify-between gap-4 border-b border-white bg-gray-100 px-6 py-4 pr-40 dark:border-gray-900 dark:bg-gray-900 sm:flex-nowrap">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-color text-white">
                <UserRound className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-color dark:text-teal-600">
                  Paciente encontrado
                </p>
                <h3 className="truncate text-xl font-bold leading-tight text-slate-950 dark:text-white">
                  {patient.name}
                </h3>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:ml-auto">
              <span className="rounded-full bg-color/10 px-3 py-1.5 text-sm font-medium text-color dark:bg-teal-800 dark:text-white">
                {patient.regime || "Régimen sin registrar"}
              </span>
              <span className="rounded-full bg-blue-100 px-3 py-1.5 text-sm font-medium text-blue-800 dark:bg-blue-900/50 dark:text-white">
                {patient.convenioRelation?.name || "Convenio sin registrar"}
              </span>
            </div>
          </header>

          <div className="divide-y divide-slate-200 px-6 dark:divide-gray-700">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-4 md:grid-cols-4">
              <InfoField
                label="Tipo documento"
                value={patient.documentRelation?.name}
              />
              <InfoField
                label="Número documento"
                value={patient.documentNumber}
              />
              <InfoField label="Régimen" value={patient.regime} />
              <InfoField
                label="Convenio"
                value={patient.convenioRelation?.name}
              />
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-4 md:grid-cols-4">
              <InfoField label="Teléfono fijo" value={patient.landline} />
              <InfoField label="Celular" value={patient.phoneNumber} />
              <InfoField label="Celular 2" value={patient.phoneNumber2} />
              <InfoField
                label="IPS primaria"
                value={patient.ipsPrimariaRelation?.name}
              />
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-4 md:grid-cols-4">
              <div className="col-span-2">
                <InfoField label="Correo electrónico" value={patient.email} />
              </div>
              <div className="col-span-2">
                <InfoField label="Dirección" value={patient.address} />
              </div>
            </div>
          </div>
        </div>
      )}
      renderPatientActions={(patient, _refreshSearch, selectPatient) => (
        <div className="absolute right-6 top-4 max-sm:right-3 max-sm:top-3">
          <Suspense
            fallback={
              <span className="text-sm text-gray-500">Cargando...</span>
            }
          >
            <ModalPatient
              id={patient.id}
              paciente={patient}
              buttonText="Editar"
              onSuccess={selectPatient}
            />
          </Suspense>
        </div>
      )}
      renderNotFound={(query, _refreshSearch, selectPatient) => (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
          <span>No se encontró un paciente con este documento.</span>
          <Suspense
            fallback={
              <span className="text-sm text-gray-500">Cargando...</span>
            }
          >
            <ModalPatient
              id={null}
              paciente={null}
              initialDocumentNumber={query.documentNumber}
              initialDocumentType={query.documentType}
              buttonText="Registrar Paciente"
              onSuccess={selectPatient}
            />
          </Suspense>
        </div>
      )}
    />
  </section>
);

interface InfoFieldProps {
  label: string;
  value: string | number | null | undefined;
}

const InfoField: React.FC<InfoFieldProps> = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-gray-400">
      {label}
    </p>
    <p
      className={`wrap-break-words text-base font-semibold ${value ? "text-slate-900 dark:text-gray-100" : "italic text-slate-400 dark:text-gray-500"}`}
    >
      {value || "No registrado"}
    </p>
  </div>
);

export default SeccionPacienteEncuesta;
