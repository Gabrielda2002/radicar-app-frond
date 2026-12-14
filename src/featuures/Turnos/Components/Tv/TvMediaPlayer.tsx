import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TV_MEDIA_PLAYLIST } from "../../utils/tvMedia";
import { TvWaitingState } from "./TvWaitingState";

interface TvMediaPlayerProps {
  paused?: boolean;
}

export const TvMediaPlayer = ({ paused = false }: TvMediaPlayerProps) => {
  const [index, setIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const [blocked, setBlocked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const availableItems = useMemo(
    () => TV_MEDIA_PLAYLIST.filter((item) => !failedIds.includes(item.id)),
    [failedIds],
  );
  const current =
    availableItems.length > 0
      ? availableItems[index % availableItems.length]
      : undefined;

  const playVideo = useCallback((video: HTMLVideoElement) => {
    void video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setBlocked(true);
      }
    });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !current) return;

    if (paused) {
      video.pause();
      return;
    }

    playVideo(video);
  }, [current, paused, playVideo]);

  const advance = useCallback(() => {
    if (availableItems.length <= 1) {
      const video = videoRef.current;
      if (video) {
        video.currentTime = 0;
        playVideo(video);
      }
      return;
    }

    setIndex((currentIndex) => (currentIndex + 1) % availableItems.length);
  }, [availableItems.length, playVideo]);

  const handleError = useCallback(() => {
    if (!current) return;

    setFailedIds((ids) =>
      ids.includes(current.id) ? ids : [...ids, current.id],
    );
  }, [current]);

  if (blocked || !current) return <TvWaitingState />;

  return (
    <section
      aria-label="Contenido institucional"
      className="relative flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 xl:rounded-3xl"
    >
      <video
        key={current.id}
        ref={videoRef}
        src={current.src}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        className="h-full w-full object-contain"
        onEnded={advance}
        onError={handleError}
      />
    </section>
  );
};
