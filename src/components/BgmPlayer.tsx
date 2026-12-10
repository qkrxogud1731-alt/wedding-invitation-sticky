import React, { useEffect, useRef, useState } from "react";
import { VolumeX } from "lucide-react";

interface BgmPlayerProps {
  src: string;
  title?: string;
}

export const BgmPlayer: React.FC<BgmPlayerProps> = ({ src, title }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.45;
    }
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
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
        preload="none"
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "배경음악 끄기" : "배경음악 켜기"}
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
