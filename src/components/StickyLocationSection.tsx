import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { Copy } from "lucide-react";
import type { WeddingData } from "../data/wedding";
import { useReveal } from "../hooks/useReveal";
import { OvalBadge } from "./Decorations";

interface StickyLocationSectionProps {
  data: WeddingData;
  onNotify: (msg: string) => void;
}

export const StickyLocationSection: React.FC<StickyLocationSectionProps> = ({
  data,
  onNotify,
}) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const { venue } = data;

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(container, {
      center: [venue.lat, venue.lng],
      zoom: 16,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    // Compact, subtle single-line attribution without bulky Donate banner or Leaflet flag
    L.control
      .attribution({
        position: "bottomright",
        prefix: false,
      })
      .addTo(map);

    // Custom Venue Pin with Crisp Label Pill ("순천 아모르웨딩컨벤션")
    const pinHtml = `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);pointer-events:auto;">
        <div style="background:#1C1B1B;color:#FFFFFF;font-family:'Pretendard Variable',Pretendard,sans-serif;font-size:12px;font-weight:600;letter-spacing:-0.01em;white-space:nowrap;padding:5px 11px;border-radius:9999px;border:1.5px solid #F7A8B8;box-shadow:0 4px 12px rgba(0,0,0,0.26);">
          ${venue.name}
        </div>
        <svg width="26" height="32" viewBox="0 0 26 32" fill="none" style="margin-top:2px;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.28));">
          <path d="M13 1C6.37 1 1 6.37 1 13C1 21.5 13 31 13 31C13 31 25 21.5 25 13C25 6.37 19.63 1 13 1Z" fill="#E46C83" stroke="#FFFFFF" stroke-width="2"/>
          <circle cx="13" cy="12.5" r="4.5" fill="#FFFFFF"/>
        </svg>
      </div>
    `;

    const venueIcon = L.divIcon({
      html: pinHtml,
      className: "",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    L.marker([venue.lat, venue.lng], { icon: venueIcon }).addTo(map);

    // Ensure tiles layout cleanly once section becomes visible
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 250);

    mapInstanceRef.current = map;

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [venue.lat, venue.lng, venue.name, visible]);

  const isMobileDevice = () =>
    typeof navigator !== "undefined" &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(venue.address);
      onNotify("주소가 복사되었습니다.");
    } catch {
      onNotify("주소 복사에 실패했습니다.");
    }
  };

  const openNaverMap = () => {
    const encodedName = encodeURIComponent(venue.name);
    const encodedAddr = encodeURIComponent(venue.address);
    const webUrl = `https://map.naver.com/p/search/${encodedAddr}`;

    if (isMobileDevice()) {
      const appUrl = `nmap://route/car?dlat=${venue.lat}&dlng=${venue.lng}&dname=${encodedName}&appname=${encodeURIComponent(window.location.origin)}`;
      const clickedAt = Date.now();
      window.location.href = appUrl;
      window.setTimeout(() => {
        if (Date.now() - clickedAt < 1800) {
          window.open(webUrl, "_blank", "noopener,noreferrer");
        }
      }, 1200);
    } else {
      window.open(webUrl, "_blank", "noopener,noreferrer");
    }
  };

  const openKakaoMap = () => {
    const encodedName = encodeURIComponent(venue.name);
    window.open(
      `https://map.kakao.com/link/to/${encodedName},${venue.lat},${venue.lng}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const openTmap = () => {
    if (isMobileDevice()) {
      const encodedName = encodeURIComponent(venue.name);
      window.location.href = `tmap://route?goalname=${encodedName}&goalx=${venue.lng}&goaly=${venue.lat}`;
      window.setTimeout(() => {
        onNotify("티맵 앱이 설치되어 있지 않으면 실행되지 않을 수 있습니다.");
      }, 1400);
    } else {
      copyAddress();
      onNotify("티맵은 모바일 앱 전용입니다. 주소를 복사해 드렸어요.");
    }
  };

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#242424] px-4 py-14 text-center`}
    >
      <OvalBadge label="LOCATION" />

      <h2 className="mt-5 text-[21px] font-semibold text-[#F7F7F5]">
        식장 위치
      </h2>

      {/* Venue Details + Inline Copy Icon matching Sticky-Love */}
      <div className="mt-5 space-y-1.5 text-[15px]">
        <p className="font-medium text-[#D6D7D3]">{venue.name}</p>
        <p className="font-medium text-[#D6D7D3]">{venue.hall}</p>
        <div className="pt-0.5">
          <button
            type="button"
            onClick={copyAddress}
            className="inline-flex items-center gap-1.5 text-[14.5px] text-[#E6E7E4] transition hover:text-white cursor-pointer"
          >
            <span>{venue.address}</span>
            <Copy className="h-3.5 w-3.5 text-[#A7A9A4]" />
          </button>
        </div>
      </div>

      {/* Interactive Map with Custom Pin Label + Seamlessly Attached 3-Button Dark Bar */}
      <div className="mx-auto mt-6 w-full max-w-[368px] overflow-hidden border border-white/18 bg-[#2B2A2A]">
        <div
          ref={mapContainerRef}
          className="wedding-leaflet-map relative z-0 h-[250px] w-full bg-[#EAE7E1]"
        />

        {/* 3-Column Nav Bar */}
        <div className="grid grid-cols-3 border-t border-white/15 bg-[#282727] py-3">
          <button
            type="button"
            onClick={openNaverMap}
            className="flex items-center justify-center gap-1.5 border-r border-white/15 py-1 text-[12.5px] font-medium text-[#F7F7F5] transition hover:text-white sm:gap-2 sm:text-[13px] cursor-pointer"
          >
            <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] bg-white">
              <span className="h-2.5 w-2.5 rounded-full bg-[#03C75A]" />
            </span>
            <span>네이버 지도</span>
          </button>

          <button
            type="button"
            onClick={openKakaoMap}
            className="flex items-center justify-center gap-1.5 border-r border-white/15 py-1 text-[12.5px] font-medium text-[#F7F7F5] transition hover:text-white sm:gap-2 sm:text-[13px] cursor-pointer"
          >
            <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] bg-[#FEE500] text-[10px] font-extrabold text-[#1D3587]">
              ➤
            </span>
            <span>카카오내비</span>
          </button>

          <button
            type="button"
            onClick={openTmap}
            className="flex items-center justify-center gap-1.5 py-1 text-[12.5px] font-medium text-[#F7F7F5] transition hover:text-white sm:gap-2 sm:text-[13px] cursor-pointer"
          >
            <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] bg-white text-[11px] font-black text-[#4263EB]">
              T
            </span>
            <span>티맵</span>
          </button>
        </div>
      </div>

      {/* Subtle Transport & Parking Guide */}
      {(venue.busInfo || venue.parkingInfo || venue.tel) && (
        <div className="mx-auto mt-7 max-w-[368px] space-y-3 border-t border-white/10 pt-6 text-left text-[13.5px] text-[#D6D7D3]">
          {venue.busInfo && (
            <div className="flex justify-between gap-4">
              <span className="shrink-0 font-semibold text-[#F7F7F5]">
                버스 안내
              </span>
              <span className="text-right text-[#C5C6C2]">{venue.busInfo}</span>
            </div>
          )}
          {venue.parkingInfo && (
            <div className="flex justify-between gap-4">
              <span className="shrink-0 font-semibold text-[#F7F7F5]">
                주차 안내
              </span>
              <span className="text-right text-[#C5C6C2]">
                {venue.parkingInfo}
              </span>
            </div>
          )}
          {venue.tel && (
            <div className="flex justify-between gap-4">
              <span className="shrink-0 font-semibold text-[#F7F7F5]">
                예식장 문의
              </span>
              <a
                href={`tel:${venue.tel}`}
                className="text-right text-[#C5C6C2] underline underline-offset-4 hover:text-white"
              >
                {venue.tel}
              </a>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
