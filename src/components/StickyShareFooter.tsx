import React from "react";
import { Link2 } from "lucide-react";
import type { WeddingData } from "../data/wedding";

interface StickyShareFooterProps {
  data: WeddingData;
  onNotify: (msg: string) => void;
}

declare global {
  interface Window {
    Kakao?: {
      isInitialized: () => boolean;
      init: (key: string) => void;
      Share: {
        sendDefault: (config: Record<string, unknown>) => void;
      };
    };
  }
}

function loadKakaoSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Kakao) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Kakao SDK load failed"));
    document.head.appendChild(script);
  });
}

export const StickyShareFooter: React.FC<StickyShareFooterProps> = ({
  data,
  onNotify,
}) => {
  const getShareUrl = () =>
    typeof window !== "undefined"
      ? window.location.origin + window.location.pathname
      : data.site.url;

  const copyUrl = async () => {
    const shareUrl = getShareUrl();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        onNotify("청첩장 주소가 복사되었습니다.");
        return;
      }
    } catch {
      // fallback below for legacy in-app browsers
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      textarea.remove();
      onNotify(
        ok ? "청첩장 주소가 복사되었습니다." : "주소 복사에 실패했습니다."
      );
    } catch {
      onNotify("주소 복사에 실패했습니다.");
    }
  };

  const shareKakao = async () => {
    const url = getShareUrl();
    const title = `${data.groom.name} ♥ ${data.bride.name} 결혼합니다`;
    const description = `${data.dateKorean} · ${data.venue.name} ${data.venue.hall}`;

    if (data.site.kakaoJsKey.trim()) {
      try {
        await loadKakaoSdk();
        if (window.Kakao) {
          if (!window.Kakao.isInitialized()) {
            window.Kakao.init(data.site.kakaoJsKey.trim());
          }
          const ogImageUrl = new URL(data.images.ogThumbnail, url).toString();
          window.Kakao.Share.sendDefault({
            objectType: "feed",
            content: {
              title,
              description,
              imageUrl: ogImageUrl,
              link: { mobileWebUrl: url, webUrl: url },
            },
            buttons: [
              {
                title: "모바일 청첩장 보기",
                link: { mobileWebUrl: url, webUrl: url },
              },
            ],
          });
          return;
        }
      } catch {
        // Fallback below
      }
    }

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: description, url });
        return;
      } catch {
        return;
      }
    }

    await copyUrl();
  };

  return (
    <footer className="bg-[#242424] pt-8">
      {/* Stacked Full-Width Outlined Dark Share Buttons matching Sticky-Love */}
      <div className="mx-auto max-w-[368px] space-y-3 px-4 sm:px-0">
        <button
          type="button"
          onClick={shareKakao}
          className="flex h-[54px] w-full items-center justify-between rounded-[12px] border border-white/15 bg-[#2C2B2B] px-5 text-[14.5px] font-semibold text-[#F7F7F5] transition hover:bg-[#353333] cursor-pointer"
        >
          <span>카카오톡으로 공유하기</span>
          {/* Kakao-style White Speech Bubble Icon */}
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 fill-white"
            aria-hidden="true"
          >
            <path d="M12 4C6.9 4 2.8 7.2 2.8 11.2c0 2.6 1.7 4.8 4.3 6.1-.2.7-.7 2.4-.8 2.8-.1.5.2.5.4.3.2-.1 2.5-1.7 3.5-2.4.6.1 1.2.2 1.8.2 5.1 0 9.2-3.2 9.2-7.2S17.1 4 12 4z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={copyUrl}
          className="flex h-[54px] w-full items-center justify-between rounded-[12px] border border-white/15 bg-[#2C2B2B] px-5 text-[14.5px] font-semibold text-[#F7F7F5] transition hover:bg-[#353333] cursor-pointer"
        >
          <span>청첩장 주소 복사하기</span>
          <Link2 className="h-5 w-5 text-white/90" />
        </button>
      </div>

      {/* Bottom Emblem & Copyright Bar matching Sticky-Love */}
      <div className="mt-14 border-t border-white/12 py-11 text-center">
        <div className="mx-auto flex h-9 w-9 items-center justify-center opacity-55">
          <svg
            viewBox="0 0 36 38"
            fill="none"
            className="h-8 w-8"
            aria-hidden="true"
          >
            <path
              d="M18 6.5C15 2 6.5 2 3.5 7.5C0.5 13 4 22 18 34.5C32 22 35.5 13 32.5 7.5C29.5 2 21 2 18 6.5Z"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1.3"
            />
            <text
              x="18"
              y="20"
              textAnchor="middle"
              fill="rgba(255,255,255,0.75)"
              className="font-oval-serif text-[8.5px] tracking-widest"
            >
              T&amp;D
            </text>
          </svg>
        </div>

        <p className="mt-2.5 text-[11px] tracking-[0.06em] text-white/38">
          2027. 06. 19 · {data.groom.englishName} &amp; {data.bride.englishName}
        </p>
      </div>
    </footer>
  );
};
