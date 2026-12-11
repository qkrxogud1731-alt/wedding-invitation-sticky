import React from "react";
import type { WeddingData } from "../data/wedding";
import { useReveal } from "../hooks/useReveal";
import { BeigeMaskingTape } from "./Decorations";

interface CoupleCollageSectionProps {
  data: WeddingData;
}

interface HeartPaperFrameProps {
  id: string;
  imageSrc: string;
  /** CSS object-position value */
  objectPosition: string;
  /** CSS transform-origin for fine horizontal/vertical zoom centering */
  transformOrigin: string;
  /** Zoom scale so each person's face fills the heart centered */
  scale: number;
  /** Hand-cut irregular pink sticker SVG path (200x200 viewBox) */
  stickerPath: string;
  tapeLabel: string;
  tapeClass: string;
  wideTape?: boolean;
  innerBgClass?: string;
  alt: string;
}

// Hand-cut wobbly uneven pink paper sticker silhouettes (non-rectangular organic torn/scissor edges)
const GROOM_STICKER_PATH =
  "M12 10 L36 6 L64 11 L96 5 L128 9 L160 5 L189 11 L195 36 L190 66 L196 98 L191 132 L196 164 L188 191 L158 196 L126 191 L94 197 L62 191 L31 196 L9 189 L4 158 L10 126 L4 94 L9 62 L5 34 Z";

const BRIDE_STICKER_PATH =
  "M10 12 L42 6 L74 10 L108 4 L140 10 L170 6 L192 13 L196 42 L191 74 L197 108 L190 140 L195 170 L187 192 L156 196 L122 191 L88 197 L56 192 L26 196 L8 187 L5 154 L10 120 L4 86 L10 52 L5 26 Z";

const KKAKKA_STICKER_PATH =
  "M11 11 L39 5 L71 10 L103 5 L136 10 L167 5 L191 12 L196 39 L191 70 L196 103 L190 136 L195 167 L188 191 L157 196 L124 191 L91 196 L58 191 L28 195 L9 188 L4 156 L9 123 L5 89 L10 56 L5 29 Z";

const HeartPaperFrame: React.FC<HeartPaperFrameProps> = ({
  id,
  imageSrc,
  objectPosition,
  transformOrigin,
  scale,
  stickerPath,
  tapeLabel,
  tapeClass,
  wideTape = false,
  innerBgClass = "",
  alt,
}) => {
  return (
    <div className="relative mx-auto w-full max-w-[168px] pt-3.5">
      {/* Top Tilted Beige Masking Tape */}
      <div className="absolute top-0 left-1/2 z-20 -translate-x-1/2">
        <BeigeMaskingTape label={tapeLabel} className={tapeClass} wide={wideTape} />
      </div>

      {/* Hand-Cut Irregular Pink Paper Sticker + Heart Window Cutout */}
      <div className="relative aspect-square w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.34)]">
        {/* SVG Pink Hand-Cut Sticker Paper Backdrop & Crumpled Creases */}
        <svg
          viewBox="0 0 200 200"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={`handcut-sticker-${id}`}>
              <path d={stickerPath} />
            </clipPath>
            {/* Normalized 0..1 heart clipPath for HTML <img> */}
            <clipPath
              id={`heart-img-clip-${id}`}
              clipPathUnits="objectBoundingBox"
            >
              <path d="M0.5 0.27 C0.42 0.13, 0.13 0.13, 0.115 0.36 C0.10 0.58, 0.325 0.735, 0.5 0.875 C0.675 0.735, 0.90 0.58, 0.885 0.36 C0.87 0.13, 0.58 0.13, 0.5 0.27 Z" />
            </clipPath>
          </defs>

          <g clipPath={`url(#handcut-sticker-${id})`}>
            <rect width="200" height="200" fill="#E26D83" />
            {/* Organic crumpled paper crease highlights & shadows */}
            <path
              d="M2 34 L56 58 L94 16 M196 42 L150 68 L176 120 M10 154 L50 126 L76 194 M190 162 L144 146 L120 196 M6 90 L38 104"
              stroke="#C45369"
              strokeOpacity="0.35"
              strokeWidth="1.6"
              fill="none"
            />
            <path
              d="M14 30 L58 54 M186 46 L154 65 M18 150 L52 124 M182 158 L146 144"
              stroke="#F79DAE"
              strokeOpacity="0.34"
              strokeWidth="1.2"
              fill="none"
            />
          </g>
        </svg>

        {/* Heart-Clipped Portrait Photo with Precise object-position & scale */}
        <div
          className={`absolute inset-0 overflow-hidden ${innerBgClass}`}
          style={{
            clipPath: `url(#heart-img-clip-${id})`,
            WebkitClipPath: `url(#heart-img-clip-${id})`,
          }}
        >
          <img
            src={imageSrc}
            alt={alt}
            loading="lazy"
            className="h-full w-full object-cover select-none"
            style={{
              objectPosition,
              transformOrigin,
              transform: `scale(${scale})`,
            }}
          />
        </div>

        {/* Subtle Inner Cutout Rim Shadow on top of the heart edge */}
        <svg
          viewBox="0 0 200 200"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M100 54 C84 26, 26 26, 23 72 C20 116, 65 147, 100 175 C135 147, 180 116, 177 72 C174 26, 116 26, 100 54 Z"
            fill="none"
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    </div>
  );
};

export const CoupleCollageSection: React.FC<CoupleCollageSectionProps> = ({
  data,
}) => {
  const { ref, visible } = useReveal<HTMLElement>();

  // Keep existing photo (004-1-1.webp) unchanged
  const coupleCloseup =
    data.images.gallery.find((p) => p.includes("004-1-1")) ??
    data.images.gallery[1] ??
    data.images.intro;

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#242424] px-4 pt-10 pb-14 text-center`}
    >
      <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-[#F7F7F5]">
        이 조합, 꽤 괜찮습니다
      </h2>

      <div className="mx-auto mt-8 grid max-w-[368px] grid-cols-2 gap-3.5">
        {/* Groom Card: Groom's face centered at (50%, 50%) of heart */}
        <div>
          <HeartPaperFrame
            id="groom"
            imageSrc={coupleCloseup}
            objectPosition="50% 21%"
            transformOrigin="1.5% 14%"
            scale={1.96}
            stickerPath={GROOM_STICKER_PATH}
            tapeLabel="Groom"
            tapeClass="-rotate-[6deg]"
            alt={`신랑 ${data.groom.name}`}
          />
          <p className="mt-4 text-[14px] text-[#F7F7F5]">
            <strong className="font-semibold">신랑</strong> {data.groom.name}
          </p>
          <p className="mt-2 text-[12px] leading-[1.6] tracking-[-0.02em] break-keep text-[#D6D7D3]">
            다정함과 유머 담당 신랑입니다.
            <br />
            평생 든든한 내 편이 되겠습니다.
          </p>
        </div>

        {/* Bride Card: Bride's face centered at (50%, 50%) of heart */}
        <div>
          <HeartPaperFrame
            id="bride"
            imageSrc={coupleCloseup}
            objectPosition="50% 34%"
            transformOrigin="87.2% 20%"
            scale={2.02}
            stickerPath={BRIDE_STICKER_PATH}
            tapeLabel="Bride"
            tapeClass="rotate-[5deg]"
            alt={`신부 ${data.bride.name}`}
          />
          <p className="mt-4 text-[14px] text-[#F7F7F5]">
            <strong className="font-semibold">신부</strong> {data.bride.name}
          </p>
          <p className="mt-2 text-[12px] leading-[1.6] tracking-[-0.02em] break-keep text-[#D6D7D3]">
            웃음과 행복 담당 신부입니다.
            <br />
            따뜻하고 포근한 가정을 만들게요.
          </p>
        </div>
      </div>

      {/* Centered Ring Bearer Kkakka Card (between Groom/Bride and "We're getting married!" Polaroid) */}
      <div className="mx-auto mt-10 max-w-[368px]">
        <HeartPaperFrame
          id="kkakka"
          imageSrc={data.images.ringBearer}
          objectPosition="50% 20%"
          transformOrigin="50% 26%"
          scale={1.08}
          stickerPath={KKAKKA_STICKER_PATH}
          tapeLabel="Ring Bearer"
          tapeClass="-rotate-[3deg]"
          wideTape
          innerBgClass="bg-white"
          alt="화동 까까"
        />
        <p className="mt-4 text-[14px] text-[#F7F7F5]">
          <strong className="font-semibold">화동</strong> 까까
        </p>
        <p className="font-hand-kr mt-2 flex items-center justify-center gap-1 whitespace-nowrap text-[clamp(13.5px,3.8vw,16.5px)] leading-[1.5] tracking-[0.005em] text-[#FCD592]">
          <span aria-hidden="true" className="text-[10px] text-[#FCD592]/75">
            ✦
          </span>
          <span>🐾 귀여둥이 까까의 화동도 준비되어있습니다~!! 💛</span>
          <span aria-hidden="true" className="text-[10px] text-[#FCD592]/75">
            ✦
          </span>
        </p>
      </div>
    </section>
  );
};
