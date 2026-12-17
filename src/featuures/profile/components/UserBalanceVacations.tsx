import { Calendar, CheckCircle2, XCircle } from "lucide-react";
import { FormatDate } from "@/utils/FormatDate";
import { useFetchMyBalance } from "../hooks/useFetchMyBalance";

interface DetailRowProps {
  title: string;
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  iconClassName?: string;
}

const DetailRow = ({ title, label, icon, children, iconClassName = "text-slate-500 dark:text-slate-300" }: DetailRowProps) => (
  <div className="flex items-center gap-3.5 px-5 py-4" title={title}>
    <div className={`w-10 h-10 rounded-lg bg-slate-50 dark:bg-gray-700/60 border border-slate-100 dark:border-gray-600/50 flex items-center justify-center shrink-0 ${iconClassName}`}>
      {icon}
    </div>
    <div className="flex flex-col min-w-0 gap-0.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">
        {label}
      </span>
      {children}
    </div>
  </div>
);

const UserBalanceVacations = () => {
  const { data } = useFetchMyBalance();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {data?.data.periodos.map((p, index) => {
        const startDate = FormatDate(p.fechaInicio, false);
        const endDate = FormatDate(p.fechaFin, false);
        const startYear = startDate.slice(0, 4);
        const endYear = endDate.slice(0, 4);
        const hasAvailableDays = parseFloat(p.diasDisponibles) > 0;
        const periodNumber = index + 1;
        const dates = [
          { label: "Fecha Inicio", title: "Inicio", value: startDate },
          { label: "Fecha Fin", title: "Fin", value: endDate },
        ];

        return (
          <div
            key={p.balanceId ?? index}
            className="rounded-2xl border border-gray-200/80 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xs overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2.5 min-w-0">
                <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
                <h2
                  className={`text-base font-bold truncate px-3 py-1 ${
                    p.vencido
                      ? "text-white rounded-md bg-red-400 dark:bg-red-900  dark:text-white"
                      : "text-gray-900 rounded-md bg-slate-200 dark:bg-gray-700  dark:text-white"
                  }`}
                >
                  Periodo #{periodNumber}
                </h2>
              </div>

              {startYear && endYear && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300 whitespace-nowrap shrink-0">
                  {startYear} - {endYear}
                </span>
              )}
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {dates.map(({ label, title, value }) => (
                <DetailRow
                  key={title}
                  title={`Fecha de ${title} del Periodo ${periodNumber}`}
                  label={`${label} ${periodNumber}:`}
                  icon={<Calendar className="w-4 h-4 shrink-0" />}
                >
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {value}
                  </span>
                </DetailRow>
              ))}

              <DetailRow
                title={`Días disponibles del Periodo ${periodNumber}`}
                label={`Días Disponibles ${periodNumber}:`}
                icon={hasAvailableDays ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                iconClassName={hasAvailableDays ? "text-teal-600 dark:text-teal-400" : undefined}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {p.diasDisponibles}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                    días
                  </span>
                </div>
              </DetailRow>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default UserBalanceVacations;
