import React, { useEffect, useRef, useState } from "react";
import { VolumeX } from "lucide-react";

interface BgmPlayerProps {
  src: string;
  title?: string;
}

const UNLOCK_EVENTS: Array<keyof WindowEventMap> = [
  "touchstart",
  "pointerdown",
  "click",
  "scroll",
];

export const BgmPlayer: React.FC<BgmPlayerProps> = ({ src, title }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const userMutedRef = useRef(false);
  const unlockedRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.45;
    audio.loop = true;

    let listenersAttached = false;

    const detachUnlockListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      for (const evt of UNLOCK_EVENTS) {
        window.removeEventListener(evt, handleFirstInteraction, true);
      }
    };

    const tryAutoPlay = async () => {
      if (userMutedRef.current || unlockedRef.current) {
        detachUnlockListeners();
        return;
      }
      try {
        await audio.play();
        unlockedRef.current = true;
        setPlaying(true);
        detachUnlockListeners();
      } catch {
        setPlaying(false);
      }
    };

    function handleFirstInteraction(event: Event) {
      if (userMutedRef.current || unlockedRef.current) {
        detachUnlockListeners();
        return;
      }
      if (
        event.target instanceof Node &&
        buttonRef.current?.contains(event.target)
      ) {
        return;
      }
      void tryAutoPlay();
    }

    const attachUnlockListeners = () => {
      if (listenersAttached || userMutedRef.current || unlockedRef.current) {
        return;
      }
      listenersAttached = true;
      for (const evt of UNLOCK_EVENTS) {
        window.addEventListener(evt, handleFirstInteraction, {
          passive: true,
          capture: true,
        });
      }
    };

    // 1) Attempt immediate autoplay on mount; if blocked, wait for first gesture
    audio
      .play()
      .then(() => {
        unlockedRef.current = true;
        setPlaying(true);
      })
      .catch(() => {
        setPlaying(false);
        attachUnlockListeners();
      });

    // 2) Pause when screen locks / app switches, and restore previous playing state upon return
    const handleVisibilityChange = () => {
      if (document.hidden) {
        wasPlayingBeforeHideRef.current = !audio.paused && !userMutedRef.current;
        if (!audio.paused) {
          audio.pause();
          setPlaying(false);
        }
      } else if (wasPlayingBeforeHideRef.current && !userMutedRef.current) {
        wasPlayingBeforeHideRef.current = false;
        audio
          .play()
          .then(() => {
            setPlaying(true);
          })
          .catch(() => {
            // If iOS requires a fresh gesture after backgrounding, arm unlock listeners
            unlockedRef.current = false;
            setPlaying(false);
            attachUnlockListeners();
          });
      }
    };

    const handlePageHide = () => {
      wasPlayingBeforeHideRef.current = !audio.paused && !userMutedRef.current;
      if (!audio.paused) {
        audio.pause();
        setPlaying(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      detachUnlockListeners();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      audio.pause();
    };
  }, [src]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userMutedRef.current = true;
      wasPlayingBeforeHideRef.current = false;
      unlockedRef.current = true;
      audio.pause();
      setPlaying(false);
    } else {
      userMutedRef.current = false;
      audio.volume = 0.45;
      try {
        await audio.play();
        unlockedRef.current = true;
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="auto"
        playsInline
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onEnded={() => setPlaying(false)}
      />
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={playing ? "배경음악 끄기" : "배경음악 켜기"}
        aria-pressed={playing}
        title={title ? `BGM: ${title}` : "배경음악"}
        className="flex h-8 items-center gap-1.5 rounded-full border border-white/18 bg-[#323030]/85 px-3 text-[11px] text-[#F7F7F5] backdrop-blur-sm transition hover:bg-[#3e3c3c] cursor-pointer"
      >
        {playing ? (
          <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
            <span className="h-full w-[2px] origin-bottom bg-[#E46C83] animate-eq-1" />
            <span className="h-full w-[2px] origin-bottom bg-[#FCD592] animate-eq-2" />
            <span className="h-full w-[2px] origin-bottom bg-[#E46C83] animate-eq-3" />
          </span>
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-white/70" />
        )}
        <span className="text-[10.5px] font-medium tracking-wider">BGM</span>
      </button>
    </>
  );
};
