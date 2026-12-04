import React, { useEffect, useState } from "react";
import LoadingState from "../LoadingState";

interface LoadingSpinnerProps {
  duration?: number;
  onFinish?: () => void;
}

/**
 * Overlay de carga con tiempo mínimo de visualización.
 *
 * Envuelve `LoadingState` en modo `overlay` para conservar el comportamiento
 * heredado (duración mínima y callback `onFinish`) con el indicador unificado
 * de la aplicación. Preferí `LoadingState` directamente en código nuevo.
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  duration = 5000,
  onFinish,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        setIsVisible(false);
        if (onFinish) onFinish();
      }, 500);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onFinish]);

  if (!isVisible) return null;

  return (
    <div
      className={`transition-opacity duration-700 ease-in-out ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <LoadingState variant="overlay" label={null} />
    </div>
  );
};

export default LoadingSpinner;
