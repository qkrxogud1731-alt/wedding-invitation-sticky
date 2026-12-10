import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { ArrowLeft, CheckCircle2, Download, Printer, QrCode } from "lucide-react";
import { WEDDING_DATA } from "../data/wedding";

type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export const QrStudioPage: React.FC = () => {
  const defaultUrl =
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
      ? window.location.origin
      : WEDDING_DATA.site.url;

  const [targetUrl, setTargetUrl] = useState(defaultUrl);
  const [ecLevel, setEcLevel] = useState<ErrorCorrectionLevel>("H");
  const [margin, setMargin] = useState<number>(2);
  const [fgColor, setFgColor] = useState<string>("#000000");
  const [transparentBg, setTransparentBg] = useState<boolean>(true);
  const [pngSize, setPngSize] = useState<number>(2048);

  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [pngDataUrl, setPngDataUrl] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const value = targetUrl.trim() || WEDDING_DATA.site.url;
    const lightColor = transparentBg ? "#00000000" : "#FFFFFF";

    async function generate() {
      try {
        const [svg, png] = await Promise.all([
          QRCode.toString(value, {
            type: "svg",
            errorCorrectionLevel: ecLevel,
            margin,
            color: { dark: fgColor, light: lightColor },
          }),
          QRCode.toDataURL(value, {
            width: pngSize,
            errorCorrectionLevel: ecLevel,
            margin,
            color: { dark: fgColor, light: lightColor },
          }),
        ]);

        if (!cancelled) {
          setSvgMarkup(svg);
          setPngDataUrl(png);
          setErrorMsg(null);
        }
      } catch {
        if (!cancelled) {
          setErrorMsg("QR 코드를 생성할 수 없습니다. URL과 색상 코드를 확인해 주세요.");
        }
      }
    }

    generate();
    return () => {
      cancelled = true;
    };
  }, [targetUrl, ecLevel, margin, fgColor, transparentBg, pngSize]);

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wedding-qr-${WEDDING_DATA.groom.englishName.toLowerCase()}-${WEDDING_DATA.bride.englishName.toLowerCase()}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const a = document.createElement("a");
    a.href = pngDataUrl;
    a.download = `wedding-qr-${WEDDING_DATA.groom.englishName.toLowerCase()}-${WEDDING_DATA.bride.englishName.toLowerCase()}-${pngSize}px.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="min-h-screen bg-[#1D1D1D] px-4 py-10 text-[#F7F7F5]">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-[#2C2B2B] px-4 py-2 text-xs font-medium text-[#F7F7F5] transition hover:bg-[#383636]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>청첩장 메인으로 돌아가기</span>
          </a>

          <span className="font-oval-serif text-xs tracking-[0.22em] text-[#E46C83] uppercase">
            Sticky-Love Print QR · /qr
          </span>
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-white/14 bg-[#242424] shadow-2xl">
          <div className="border-b border-white/10 bg-[#323030] px-7 py-6">
            <div className="flex items-center gap-2 text-[#E46C83]">
              <QrCode className="h-4 w-4" />
              <span className="font-oval-serif text-xs tracking-[0.2em] uppercase">
                High-Resolution Print Assets
              </span>
            </div>
            <h1 className="mt-1.5 text-xl font-semibold text-[#F7F7F5]">
              종이 청첩장 인쇄용 고해상도 QR 코드 생성기
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#D6D7D3]">
              {WEDDING_DATA.groom.name} ♥ {WEDDING_DATA.bride.name} 모바일 청첩장으로 연결되는
              인쇄소 납품용 벡터(SVG) 및 초고해상도(PNG) 파일을 다운로드할 수 있습니다.
            </p>
          </div>

          <div className="grid gap-8 p-7 md:grid-cols-[1fr_290px]">
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="sticky-qr-url"
                  className="block text-xs font-semibold text-[#F7F7F5]"
                >
                  연결할 모바일 청첩장 주소 (URL)
                </label>
                <input
                  id="sticky-qr-url"
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#323030] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#E46C83]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sticky-qr-size"
                    className="block text-xs font-semibold text-[#F7F7F5]"
                  >
                    PNG 출력 해상도
                  </label>
                  <select
                    id="sticky-qr-size"
                    value={pngSize}
                    onChange={(e) => setPngSize(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#323030] px-3 py-2.5 text-xs text-white outline-none focus:border-[#E46C83]"
                  >
                    <option value={1024}>1024 × 1024 px (일반 인쇄/웹)</option>
                    <option value={2048}>2048 × 2048 px (300DPI 고해상도 권장)</option>
                    <option value={4096}>4096 × 4096 px (초고해상도 인쇄용)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sticky-qr-ec"
                    className="block text-xs font-semibold text-[#F7F7F5]"
                  >
                    오류 복원율
                  </label>
                  <select
                    id="sticky-qr-ec"
                    value={ecLevel}
                    onChange={(e) =>
                      setEcLevel(e.target.value as ErrorCorrectionLevel)
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#323030] px-3 py-2.5 text-xs text-white outline-none focus:border-[#E46C83]"
                  >
                    <option value="H">Level H (30% 복원 · 종이 인쇄 권장)</option>
                    <option value="Q">Level Q (25% 복원)</option>
                    <option value="M">Level M (15% 복원)</option>
                    <option value="L">Level L (7% 복원)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="sticky-qr-color"
                    className="block text-xs font-semibold text-[#F7F7F5]"
                  >
                    인쇄 QR 색상
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      id="sticky-qr-color"
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="h-9 w-10 cursor-pointer rounded border border-white/18 bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-full rounded-xl border border-white/18 bg-[#323030] px-2.5 py-2 text-xs uppercase text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#F7F7F5]">
                    배경 처리
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTransparentBg(true)}
                      className={`rounded-xl border py-2 text-xs transition cursor-pointer ${
                        transparentBg
                          ? "border-[#E46C83] bg-[#E46C83] font-semibold text-white"
                          : "border-white/18 bg-[#323030] text-[#D6D7D3]"
                      }`}
                    >
                      투명 배경
                    </button>
                    <button
                      type="button"
                      onClick={() => setTransparentBg(false)}
                      className={`rounded-xl border py-2 text-xs transition cursor-pointer ${
                        !transparentBg
                          ? "border-[#E46C83] bg-[#E46C83] font-semibold text-white"
                          : "border-white/18 bg-[#323030] text-[#D6D7D3]"
                      }`}
                    >
                      흰색 배경
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sticky-qr-margin"
                    className="block text-xs font-semibold text-[#F7F7F5]"
                  >
                    외곽 여백
                  </label>
                  <select
                    id="sticky-qr-margin"
                    value={margin}
                    onChange={(e) => setMargin(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#323030] px-3 py-2 text-xs text-white"
                  >
                    <option value={0}>여백 없음 (0칸)</option>
                    <option value={1}>좁게 (1칸)</option>
                    <option value={2}>표준 (2칸 · 권장)</option>
                    <option value={4}>넉넉하게 (4칸)</option>
                  </select>
                </div>
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-red-950/60 px-4 py-2.5 text-xs text-red-200">
                  {errorMsg}
                </p>
              )}

              <div className="rounded-2xl border border-white/12 bg-[#323030] p-4 text-xs text-[#D6D7D3]">
                <div className="flex items-center gap-1.5 font-semibold text-white">
                  <Printer className="h-3.5 w-3.5 text-[#E46C83]" />
                  <span>종이 청첩장 인쇄 체크리스트</span>
                </div>
                <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E46C83]" />
                    <span>
                      인쇄소 일러스트레이터(AI) / PDF 편집에는 크기 손실이 없는{" "}
                      <strong className="text-white">SVG 벡터 원본</strong> 전달을 권장합니다.
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E46C83]" />
                    <span>
                      종이 인쇄 시 QR 색상은 먹 100%(<code className="text-white">#000000</code>), 크기는{" "}
                      <strong className="text-white">1.5cm × 1.5cm 이상</strong>을 권장합니다.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Live Preview Card */}
            <div className="flex flex-col items-center justify-between rounded-2xl border border-white/14 bg-[#323030] p-6">
              <div className="w-full text-center">
                <span className="font-oval-serif text-[11px] tracking-[0.22em] text-[#FCD592] uppercase">
                  Live Vector Preview
                </span>

                <div
                  className={`mx-auto mt-3 flex aspect-square w-full max-w-[220px] items-center justify-center rounded-2xl border border-white/15 p-4 ${
                    transparentBg
                      ? "bg-[linear-gradient(45deg,#e8e8e8_25%,#ffffff_25%),linear-gradient(-45deg,#e8e8e8_25%,#ffffff_25%),linear-gradient(45deg,#ffffff_75%,#e8e8e8_75%),linear-gradient(-45deg,#ffffff_75%,#e8e8e8_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0]"
                      : "bg-white"
                  }`}
                >
                  {pngDataUrl ? (
                    <img
                      src={pngDataUrl}
                      alt="청첩장 인쇄용 QR 미리보기"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-xs text-gray-500">생성 중...</div>
                  )}
                </div>

                <p className="mt-3 truncate px-2 text-[11px] text-[#A7A9A4]">
                  {targetUrl}
                </p>
              </div>

              <div className="mt-6 w-full space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  disabled={!svgMarkup}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-3 text-xs font-semibold text-white transition hover:bg-black disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#E46C83]" />
                  <span>SVG 벡터 다운로드 (인쇄소 권장)</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={!pngDataUrl}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#242424] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#2E2D2D] disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PNG 다운로드 ({pngSize}px)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
