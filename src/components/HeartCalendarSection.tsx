import React, { useEffect, useMemo, useState } from "react";
import { CalendarPlus } from "lucide-react";
import type { WeddingData } from "../data/wedding";
import { useReveal } from "../hooks/useReveal";

interface HeartCalendarSectionProps {
  data: WeddingData;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getDiffDays(targetIso: string): number {
  const target = new Date(targetIso);
  const now = new Date();
  const targetMidnight = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  ).getTime();
  const nowMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  return Math.round((targetMidnight - nowMidnight) / (1000 * 60 * 60 * 24));
}

export const HeartCalendarSection: React.FC<HeartCalendarSectionProps> = ({
  data,
}) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const [diffDays, setDiffDays] = useState<number>(() =>
    getDiffDays(data.date)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDiffDays(getDiffDays(data.date));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [data.date]);

  const calendarMeta = useMemo(() => {
    const dt = new Date(data.date);
    const year = dt.getFullYear();
    const monthIndex = dt.getMonth();
    const targetDay = dt.getDate();

    const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push(d);
    }

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const korWeekdays = [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일",
    ];
    const hour24 = dt.getHours();
    const minute = dt.getMinutes();
    const period = hour24 >= 12 ? "오후" : "오전";
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const timeText =
      minute > 0
        ? `${korWeekdays[dt.getDay()]} ${period} ${hour12}시 ${minute}분`
        : `${korWeekdays[dt.getDay()]} ${period} ${hour12}시`;

    return {
      year,
      monthEnglish: monthNames[monthIndex],
      targetDay,
      cells,
      timeText,
    };
  }, [data.date]);

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#242424] px-3 pt-8 pb-14 text-center`}
    >
      {/*
       * Container-query heart wrapper (container-type: inline-size):
       * All inner typography, paddings, and grid widths scale with cqw so numbers
       * stay comfortably inside the pink heart on 320px, 360px, and 410px+ viewports.
       */}
      <div className="heart-calendar-cq relative mx-auto w-full max-w-[372px]">
        <svg
          viewBox="0 0 372 478"
          fill="none"
          aria-hidden="true"
          className="h-auto w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.3)]"
        >
          {/* Generous lower-belly organic hand-drawn heart matching Sticky-Love */}
          <path
            d="M184 80 C162 24, 80 14, 34 56 C-8 96, -4 214, 40 302 C80 380, 146 434, 194 470 C246 422, 326 346, 354 258 C380 174, 372 62, 318 26 C266 -10, 204 20, 184 80 Z"
            fill="#E26D83"
          />
        </svg>

        {/* Calendar Content Scaled in Lockstep via cqw */}
        <div
          className="absolute inset-0 flex flex-col items-center"
          style={{ paddingTop: "20.2cqw" }}
        >
          <h2
            className="font-script-en leading-none text-white"
            style={{ fontSize: "10.2cqw" }}
          >
            {calendarMeta.monthEnglish}&nbsp;&nbsp;{calendarMeta.year}
          </h2>
          <p
            className="font-medium text-white/95"
            style={{ marginTop: "1.2cqw", fontSize: "3.7cqw" }}
          >
            {calendarMeta.timeText}
          </p>

          {/* 7-Column Calendar Grid */}
          <div style={{ marginTop: "3.2cqw", width: "51cqw" }}>
            <div
              className="grid grid-cols-7 text-center font-bold text-white"
              style={{ fontSize: "3.1cqw" }}
            >
              {WEEKDAYS.map((w, idx) => (
                <div key={`${w}-${idx}`} style={{ paddingBlock: "0.6cqw" }}>
                  {w}
                </div>
              ))}
            </div>

            <div
              className="grid grid-cols-7 text-center font-semibold text-white"
              style={{
                marginTop: "0.7cqw",
                rowGap: "0.75cqw",
                fontSize: "3.5cqw",
              }}
            >
              {calendarMeta.cells.map((day, idx) => {
                if (day === null) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      style={{ height: "6.4cqw" }}
                    />
                  );
                }

                const isWeddingDay = day === calendarMeta.targetDay;

                return (
                  <div
                    key={day}
                    className="relative flex items-center justify-center"
                    style={{ height: "6.4cqw" }}
                  >
                    {isWeddingDay ? (
                      <div
                        className="relative flex items-center justify-center"
                        style={{ width: "6.8cqw", height: "6.8cqw" }}
                      >
                        <svg
                          viewBox="0 0 32 30"
                          className="absolute inset-0 h-full w-full scale-110"
                          aria-hidden="true"
                        >
                          <path
                            d="M16 6.4C13.6 1.8 6.4 1.6 3.2 6.2C0.1 10.6 2.1 17.4 7.4 22.2C10.8 25.3 14.3 27.9 16 29.2C17.7 27.9 21.2 25.3 24.6 22.2C29.9 17.4 31.9 10.6 28.8 6.2C25.6 1.6 18.4 1.8 16 6.4Z"
                            fill="#242424"
                          />
                        </svg>
                        <span
                          className="relative z-10 font-bold text-[#F7A8B8]"
                          style={{ fontSize: "3.15cqw" }}
                        >
                          {day}
                        </span>
                      </div>
                    ) : (
                      <span>{day}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Single-Line Responsive D-Day Caption Below Heart */}
      <p className="mt-5 flex items-center justify-center gap-1.5 whitespace-nowrap text-[clamp(12px,3.6vw,14.5px)] font-medium tracking-[-0.02em] text-[#F7F7F5]">
        <span>{data.groom.name}</span>
        <svg
          viewBox="0 0 20 18"
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <path
            d="M10 3.8C8.4 0.9 3.8 0.8 1.9 3.6C0 6.3 1.2 10.6 4.5 13.5C6.6 15.4 8.9 17 10 17.8C11.1 17 13.4 15.4 15.5 13.5C18.8 10.6 20 6.3 18.1 3.6C16.2 0.8 11.6 0.9 10 3.8Z"
            fill="#E46C83"
          />
        </svg>
        <span>{data.bride.name}의 결혼식이</span>
        {diffDays > 0 ? (
          <strong className="font-semibold text-[#E46C83]">
            {diffDays}일 남았습니다
          </strong>
        ) : diffDays === 0 ? (
          <strong className="font-semibold text-[#E46C83]">오늘입니다</strong>
        ) : (
          <strong className="font-semibold text-[#E46C83]">지났습니다</strong>
        )}
      </p>

      {/* Save to Phone Calendar (.ics) Button */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => {
            const toIcsUtc = (d: Date) =>
              d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

            // 2027-06-19 14:00 ~ 16:00 KST (Asia/Seoul VTIMEZONE to avoid GMT subtitle on iOS)
            const summary = "박태형 ♥ 김다솜 결혼식";
            const location =
              "순천 아모르웨딩컨벤션 1층 엘르홀 (전남 순천시 서면 압곡길 94)";
            const description = `${data.dateKorean} · ${data.venue.name} ${data.venue.hall}\\n${data.site.url}`;

            const icsContent = [
              "BEGIN:VCALENDAR",
              "VERSION:2.0",
              "PRODID:-//TaehyeongDasom//WeddingInvitation//KO",
              "CALSCALE:GREGORIAN",
              "METHOD:PUBLISH",
              "BEGIN:VTIMEZONE",
              "TZID:Asia/Seoul",
              "BEGIN:STANDARD",
              "DTSTART:19700101T000000",
              "TZOFFSETFROM:+0900",
              "TZOFFSETTO:+0900",
              "TZNAME:KST",
              "END:STANDARD",
              "END:VTIMEZONE",
              "BEGIN:VEVENT",
              "UID:wedding-20270619@taehyeong-dasom",
              `DTSTAMP:${toIcsUtc(new Date())}`,
              "DTSTART;TZID=Asia/Seoul:20270619T140000",
              "DTEND;TZID=Asia/Seoul:20270619T160000",
              `SUMMARY:${summary}`,
              `LOCATION:${location}`,
              `DESCRIPTION:${description}`,
              "BEGIN:VALARM",
              "TRIGGER:-P1D",
              "ACTION:DISPLAY",
              `DESCRIPTION:${summary} 하루 전입니다.`,
              "END:VALARM",
              "END:VEVENT",
              "END:VCALENDAR",
            ].join("\r\n");

            const blob = new Blob([icsContent], {
              type: "text/calendar;charset=utf-8",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "taehyeong-dasom-wedding.ics";
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[#F7A8B8]/35 bg-[#323030] px-5 py-2.5 text-[13px] font-medium text-[#F7F7F5] transition hover:border-[#F7A8B8] hover:bg-[#3A3737] cursor-pointer"
        >
          <CalendarPlus className="h-3.5 w-3.5 text-[#F7A8B8]" />
          <span>캘린더에 일정 저장하기</span>
        </button>
      </div>
    </section>
  );
};
