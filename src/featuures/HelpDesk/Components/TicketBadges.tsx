import React from "react";
import {
  getAnsStatusChip,
  getSupportLevelBadge,
  SupportLevelInput,
} from "../utils/ticketVisualHelpers";

interface SupportLevelBadgeProps {
  level: SupportLevelInput;
  className?: string;
}

export const SupportLevelBadge: React.FC<SupportLevelBadgeProps> = ({
  level,
  className = "",
}) => {
  const badge = getSupportLevelBadge(level);

  return (
    <span
      title={badge.title}
      className={`${badge.className} ${className}`.trim()}
    >
      {badge.label}
    </span>
  );
};

interface AnsStatusChipProps {
  status: string;
  detail?: string;
  className?: string;
}

export const AnsStatusChip: React.FC<AnsStatusChipProps> = ({
  status,
  detail,
  className = "",
}) => {
  const chip = getAnsStatusChip(status);

  return (
    <span
      title={detail ? `${chip.label} (${detail})` : chip.label}
      className={`${chip.className} ${className}`.trim()}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${chip.dotClassName}`}
        aria-hidden="true"
      />
      <span>{chip.label}</span>
      {detail && <span className="opacity-80">· {detail}</span>}
    </span>
  );
};
