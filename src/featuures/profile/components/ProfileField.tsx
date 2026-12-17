import React from "react";

interface ProfileFieldProps {
  icon: string | React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  title?: string;
}

const ProfileField: React.FC<ProfileFieldProps> = ({ icon, label, value, title }) => {
  const IconComponent = typeof icon === "string" ? null : icon;

  return (
    <div
      className="flex items-center gap-3.5 p-3.5 rounded-xl border border-gray-200/80 dark:border-gray-700 bg-white dark:bg-gray-800/60 transition-colors hover:border-gray-300 dark:hover:border-gray-600"
      title={title || label}
    >
      <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-gray-700/60 border border-slate-100 dark:border-gray-600/50 flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-300">
        {typeof icon === "string" ? (
          <img
            src={icon}
            alt={`${label} Icon`}
            className="w-4 h-4 shrink-0 dark:filter dark:invert"
          />
        ) : (
          IconComponent && <IconComponent className="w-4 h-4 shrink-0" />
        )}
      </div>
      <div className="flex flex-col min-w-0 gap-0.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">
          {label}
        </span>
        {typeof value === "string" ? (
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
            {value}
          </span>
        ) : (
          <div className="flex items-center min-w-0">{value}</div>
        )}
      </div>
    </div>
  );
};

export default ProfileField;