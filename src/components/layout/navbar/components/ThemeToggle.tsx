import React from "react";
import Button from "@/components/common/Ui/Button";
import { Moon, Sun } from "lucide-react";

interface ThemeToggleProps {
  theme: "light" | "dark";
  onToggle: () => void;
}


export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  theme,
  onToggle,
}) => {
  return (
    <Button
      variant="secondary"
      onClick={onToggle}
      aria-label="Toggle theme"
      title="Modo Oscuro / Claro"
      size="xs"
      className="h-9 w-9 lg:h-12 lg:w-12"
    >
      {theme === "light" ? (
        <Sun className="w-5 h-5 lg:w-7 lg:h-7" />
      ) : (
        <Moon className="w-5 h-5 lg:w-7 lg:h-7" />
      )}
    </Button>
  );
};

export default ThemeToggle;