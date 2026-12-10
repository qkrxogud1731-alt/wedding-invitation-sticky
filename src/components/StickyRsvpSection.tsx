import React, { useMemo, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import type { WeddingData } from "../data/wedding";
import { submitWeddingRsvp } from "../services/rsvpService";
import type { WeddingSide } from "../types/community";
import { useReveal } from "../hooks/useReveal";
import { OvalBadge } from "./Decorations";

interface StickyRsvpSectionProps {
  data: WeddingData;
  onNotify: (msg: string) => void;
}

export const StickyRsvpSection: React.FC<StickyRsvpSectionProps> = ({
  data,
  onNotify,
}) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [side, setSide] = useState<WeddingSide>("groom");
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<boolean>(true);
  const [phone, setPhone] = useState("");
  const [mealYes, setMealYes] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState<number>(1);

  const dateInfo = useMemo(() => {
    const dt = new Date(data.date);
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    const korWeekdays = [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일",
    ];
    const h = dt.getHours();
    const period = h >= 12 ? "오후" : "오전";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return {
      mm,
      dd,
      timeLine: `${korWeekdays[dt.getDay()]} ${period} ${h12}시`,
    };
  }, [data.date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      await submitWeddingRsvp({
        side,
        attending,
        guestName,
        phone,
        companionCount: Math.max(0, totalCount - 1),
        meal: mealYes ? "yes" : "no",
        message: "",
      });
      setOpen(false);
      setGuestName("");
      setPhone("");
      setTotalCount(1);
      onNotify("참석 정보가 소중히 전달되었습니다.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "전달 중 오류가 발생했습니다."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#323030] px-5 py-16 text-center`}
    >
      <OvalBadge label="RSVP" />

      <h2 className="mt-5 text-[21px] font-semibold text-[#F7F7F5]">
        참석여부
      </h2>

      <div className="mt-4 space-y-1.5 text-[15px] leading-[1.8] text-[#EAEAE6]">
        <p>참석에 부담 가지지 말아주시고,</p>
        <p>편하게 알려주세요.</p>
        <p>저희의 정성을 다하는 준비에 도움이 될 것 같아</p>
        <p>참석 여부를 알려주시면 감사하겠습니다.</p>
      </div>

      {/* Dotted Horizontal Divider matching Sticky-Love */}
      <div
        aria-hidden="true"
        className="mx-auto my-8 max-w-[356px] border-t border-dotted border-white/25"
      />

      {/* Couple Line with Coral-Red Heart */}
      <div className="flex items-center justify-center gap-3 text-[14.5px] font-semibold text-[#F7F7F5]">
        <span>신랑 {data.groom.name}</span>
        <svg viewBox="0 0 20 18" className="h-3.5 w-3.5" aria-hidden="true">
          <path
            d="M10 3.8C8.4 0.9 3.8 0.8 1.9 3.6C0 6.3 1.2 10.6 4.5 13.5C6.6 15.4 8.9 17 10 17.8C11.1 17 13.4 15.4 15.5 13.5C18.8 10.6 20 6.3 18.1 3.6C16.2 0.8 11.6 0.9 10 3.8Z"
            fill="#E5483F"
          />
        </svg>
        <span>신부 {data.bride.name}</span>
      </div>

      {/* Oversized Bold Serif Numerals 06 / 19 */}
      <p className="font-rsvp-num mt-3 text-[38px] leading-none font-bold tracking-tight text-white">
        {dateInfo.mm}
        <span className="mx-1.5 text-[28px] font-normal text-white/65">/</span>
        {dateInfo.dd}
      </p>

      <div className="mt-4 space-y-1 text-[14.5px] text-[#D6D7D3]">
        <p className="font-medium text-[#F7F7F5]">{dateInfo.timeLine}</p>
        <p>{data.venue.name}</p>
        <p>{data.venue.hall}</p>
      </div>

      <div className="mt-8">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-[46px] items-center justify-center rounded-[12px] bg-[#111111] px-6 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(0,0,0,0.3)] transition hover:bg-black cursor-pointer"
        >
          참석여부 전달하기
        </button>
      </div>

      {/* White Modal matching Sticky-Love RSVP Form */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[88svh] w-full max-w-[356px] overflow-y-auto rounded-[20px] bg-white p-6 text-left text-[#181818] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <p className="text-[11px] font-medium tracking-wider text-gray-400 uppercase">
                  RSVP
                </p>
                <h3 className="mt-0.5 text-[19px] font-semibold text-[#181818]">
                  참석여부
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="닫기"
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* 신랑/신부측 Segmented Pill */}
              <div>
                <label className="block text-[13px] font-medium text-[#333333]">
                  신랑/신부측
                </label>
                <div className="mt-1.5 grid grid-cols-2 rounded-full bg-[#F4F4F5] p-1">
                  {(
                    [
                      { value: "groom", label: "신랑측" },
                      { value: "bride", label: "신부측" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSide(opt.value)}
                      className={`rounded-full py-2 text-[13px] transition cursor-pointer ${
                        side === opt.value
                          ? "bg-white font-semibold text-[#181818] shadow-xs"
                          : "font-medium text-gray-400"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 성함 */}
              <div>
                <label
                  htmlFor="sticky-rsvp-name"
                  className="block text-[13px] font-medium text-[#333333]"
                >
                  성함 <span className="text-[#E5483F]">*</span>
                </label>
                <input
                  id="sticky-rsvp-name"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="성함 입력"
                  className="mt-1.5 w-full rounded-[12px] border border-gray-200 px-3.5 py-2.5 text-[14px] text-[#181818] placeholder:text-gray-300 outline-none focus:border-[#111111]"
                />
              </div>

              {/* 참석여부 */}
              <div>
                <label className="block text-[13px] font-medium text-[#333333]">
                  참석여부
                </label>
                <div className="mt-1.5 grid grid-cols-2 rounded-full bg-[#F4F4F5] p-1">
                  {(
                    [
                      { value: true, label: "참석" },
                      { value: false, label: "불참석" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setAttending(opt.value)}
                      className={`rounded-full py-2 text-[13px] transition cursor-pointer ${
                        attending === opt.value
                          ? "bg-white font-semibold text-[#181818] shadow-xs"
                          : "font-medium text-gray-400"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 전화번호 */}
              <div>
                <label
                  htmlFor="sticky-rsvp-phone"
                  className="block text-[13px] font-medium text-[#333333]"
                >
                  전화번호
                </label>
                <input
                  id="sticky-rsvp-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="전화번호 입력"
                  className="mt-1.5 w-full rounded-[12px] border border-gray-200 px-3.5 py-2.5 text-[14px] text-[#181818] placeholder:text-gray-300 outline-none focus:border-[#111111]"
                />
              </div>

              {/* 식사예정 */}
              <div>
                <label className="block text-[13px] font-medium text-[#333333]">
                  식사예정
                </label>
                <div className="mt-1.5 grid grid-cols-2 rounded-full bg-[#F4F4F5] p-1">
                  {(
                    [
                      { value: true, label: "참석" },
                      { value: false, label: "불참석" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setMealYes(opt.value)}
                      className={`rounded-full py-2 text-[13px] transition cursor-pointer ${
                        mealYes === opt.value
                          ? "bg-white font-semibold text-[#181818] shadow-xs"
                          : "font-medium text-gray-400"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 인원(본인포함) Stepper */}
              <div>
                <label className="block text-[13px] font-medium text-[#333333]">
                  인원(본인포함)
                </label>
                <div className="mt-1.5 flex items-center justify-between rounded-[12px] border border-gray-200 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setTotalCount((c) => Math.max(1, c - 1))}
                    aria-label="인원 감소"
                    className="p-1 text-gray-400 hover:text-[#181818] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-[14px] font-medium text-[#181818]">
                    {totalCount}명
                  </span>
                  <button
                    type="button"
                    onClick={() => setTotalCount((c) => Math.min(10, c + 1))}
                    aria-label="인원 증가"
                    className="p-1 text-gray-400 hover:text-[#181818] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full rounded-[12px] bg-[#111111] py-3.5 text-[14px] font-semibold text-white transition hover:bg-black disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "전달 중..." : "참석 정보 전달하기"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
