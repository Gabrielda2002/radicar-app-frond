import { useEffect, useState } from "react";
import axios from "axios";
import { api } from "@/utils/api-config";
import { toast } from "react-toastify";
import Input from "@/components/common/Ui/Input";
import Button from "@/components/common/Ui/Button";
import { IdCard, Search } from "lucide-react";
import { IPacientes } from "@/models/IPacientes";
import { useLazyFetchTypeDocument } from "@/hooks/useLazyFetchTypeDocument";
import Select from "./Ui/Select";

interface BuscadorPacienteProps {
  onPatientFound: (patient: IPacientes) => void;
  onPatientCleared?: () => void;
  disabled?: boolean;
  patientResultClassName?: string;
  renderPatientInfo?: (patient: IPacientes) => React.ReactNode;
  renderNotFound?: (
    searchQuery: { documentNumber: string; documentType?: string },
    refreshSearch: () => Promise<void>,
    selectPatient: (patient: IPacientes) => void,
  ) => React.ReactNode;
  renderPatientActions?: (
    patient: IPacientes,
    refreshSearch: () => Promise<void>,
    selectPatient: (patient: IPacientes) => void,
  ) => React.ReactNode;
}

const BuscadorPaciente: React.FC<BuscadorPacienteProps> = ({
  onPatientFound,
  onPatientCleared,
  disabled = false,
  patientResultClassName,
  renderPatientInfo,
  renderNotFound,
  renderPatientActions,
}) => {
  const [documento, setDocumento] = useState<string>("");
  const [typeDocument, setTypeDocument] = useState<string>();
  const [isSearching, setIsSearching] = useState(false);
  const [paciente, setPaciente] = useState<IPacientes | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const { dataDocument: data, fetchDocument } = useLazyFetchTypeDocument();

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  const executeSearch = async () => {
    if (!documento.trim()) {
      toast.error("Ingrese un número de documento");
      return;
    }

    setIsSearching(true);
    setNotFound(false);
    setSearchError(null);
    setPaciente(null);
    onPatientCleared?.();

    try {
      const response = await api.post("/pacientes-documento", {
        documentNumber: documento,
        documentType: typeDocument,
      });

      if (response.status === 200 && response.data) {
        const patientData: IPacientes = response.data;
        setPaciente(patientData);
        setNotFound(false);
        onPatientFound(patientData);
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setNotFound(true);
        setSearchError(null);
        const responseData = error.response.data as { message?: string };
        toast.error(responseData?.message || "Paciente no encontrado");
      } else {
        setNotFound(false);
        setSearchError(
          "Error al buscar el paciente. Verifique la conexión e intente nuevamente.",
        );
      }
      setPaciente(null);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = () => executeSearch();

  const selectPatient = (patient: IPacientes) => {
    setPaciente(patient);
    setNotFound(false);
    setSearchError(null);
    onPatientFound(patient);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const defaultPatientInfo = (patient: IPacientes) => (
    <>
      <p className="text-sm font-medium text-green-800 dark:text-green-200">
        Paciente encontrado:{" "}
        <span className="font-semibold">{patient.name}</span>
      </p>
      <p className="text-xs text-green-600 dark:text-green-300">
        Documento: {patient.documentNumber}
      </p>
    </>
  );

  return (
    <div className="space-y-3">
      <h5 className="text-xl font-semibold text-blue-500 dark:text-gray-200">
        Datos del Paciente:
      </h5>

      <div className="flex items-end gap-3">
        <div className="flex-1">
          <Input
            type="text"
            id="documentoPaciente"
            name="documentoPaciente"
            value={documento}
            onChange={(e) => setDocumento(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ingrese número de documento"
            label="Documento del Paciente"
            required={true}
            icon={<IdCard className="w-5 h-5" />}
            iconPosition="left"
            disabled={disabled}
          />
        </div>
        <div>
          <Select
            label="Documento"
            options={data.map((a) => ({
              value: a.id,
              label: a.name,
            }))}
            value={typeDocument}
            name="typeDocument"
            onChange={(e) => setTypeDocument(e.target.value)}
            disabled={disabled}
          />
        </div>
        <Button
          type="button"
          variant="primary"
          size="md"
          icon={<Search className="w-5 h-5" />}
          iconPosition="left"
          onClick={handleSearch}
          isLoading={isSearching}
          disabled={disabled || !documento.trim()}
        >
          Buscar
        </Button>
      </div>

      {paciente && (
        <div
          className={
            patientResultClassName ??
            "p-3 bg-green-50 border border-green-200 rounded-md dark:bg-green-900/20 dark:border-green-800"
          }
        >
          {renderPatientInfo
            ? renderPatientInfo(paciente)
            : defaultPatientInfo(paciente)}
          {!disabled &&
            renderPatientActions?.(paciente, executeSearch, selectPatient)}
        </div>
      )}
      {searchError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {searchError}
        </p>
      )}
      {notFound &&
        !paciente &&
        !disabled &&
        renderNotFound?.(
          { documentNumber: documento, documentType: typeDocument },
          executeSearch,
          selectPatient,
        )}
    </div>
  );
};

export default BuscadorPaciente;
