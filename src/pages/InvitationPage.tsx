import React, { useCallback, useRef, useState } from "react";
import { WEDDING_DATA } from "../data/wedding";
import { BgmPlayer } from "../components/BgmPlayer";
import { CoverSection } from "../components/CoverSection";
import { InviteSection } from "../components/InviteSection";
import { CoupleCollageSection } from "../components/CoupleCollageSection";
import { PolaroidSection } from "../components/PolaroidSection";
import { OurFamilySection } from "../components/OurFamilySection";
import { HeartCalendarSection } from "../components/HeartCalendarSection";
import { SlideGallerySection } from "../components/SlideGallerySection";
import { StickyLocationSection } from "../components/StickyLocationSection";
import { StickyAccountSection } from "../components/StickyAccountSection";
import { StickyRsvpSection } from "../components/StickyRsvpSection";
import { ClosingBannerSection } from "../components/ClosingBannerSection";
import { StickyGuestbookSection } from "../components/StickyGuestbookSection";
import { StickyShareFooter } from "../components/StickyShareFooter";
import { Toast } from "../components/Toast";

export const InvitationPage: React.FC = () => {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const { features } = WEDDING_DATA;

  return (
    <div className="min-h-screen w-full bg-[#181818]">
      {/* Sticky-Love Native 400px~420px Mobile Canvas */}
      <main className="relative mx-auto min-h-screen w-full max-w-[420px] bg-[#242424] shadow-[0_0_70px_rgba(0,0,0,0.55)]">
        {/* 1. Sticker & Tape Collage Cover */}
        <CoverSection
          data={WEDDING_DATA}
          bgmSlot={
            features.bgm ? (
              <BgmPlayer
                src={WEDDING_DATA.site.bgmSrc}
                title={WEDDING_DATA.site.bgmTitle}
              />
            ) : undefined
          }
        />

        {/* 2. INVITATION Greeting & Parents */}
        <InviteSection data={WEDDING_DATA} />

        {/* 3. Couple Heart Paper Collage ("이 조합, 꽤 괜찮습니다") */}
        <CoupleCollageSection data={WEDDING_DATA} />

        {/* 4. Vintage Polaroid Mini-Album ("We're getting married!") */}
        <PolaroidSection data={WEDDING_DATA} />

        {/* 4.5. OUR FAMILY — 세 식구, 평생의 약속 */}
        <OurFamilySection data={WEDDING_DATA} />

        {/* 5. Giant Dusty-Pink Heart Calendar & D-Day */}
        {features.calendar && <HeartCalendarSection data={WEDDING_DATA} />}

        {/* 6. Slide + Thumbnail Strip Wedding Gallery */}
        <SlideGallerySection images={WEDDING_DATA.images.gallery} />

        {/* 7. LOCATION Map & 3-Button Dark Navigation Bar */}
        {features.map && (
          <StickyLocationSection data={WEDDING_DATA} onNotify={notify} />
        )}

        {/* 8. RSVP Alternating #323030 Surface Section */}
        {features.rsvp && (
          <StickyRsvpSection data={WEDDING_DATA} onNotify={notify} />
        )}

        {/* 9. ACCOUNT Collapsible Accordions (between RSVP and BOARDS) */}
        {features.accountAndContact && (
          <StickyAccountSection data={WEDDING_DATA} onNotify={notify} />
        )}

        {/* 10. Full-Bleed Closing Thank-You Photo Banner */}
        <ClosingBannerSection imageSrc={WEDDING_DATA.images.ending} />

        {/* 11. BOARDS Guestbook */}
        {features.guestbook && <StickyGuestbookSection onNotify={notify} />}

        {/* 12. Share Buttons & Footer */}
        <StickyShareFooter data={WEDDING_DATA} onNotify={notify} />
      </main>

      <Toast message={toastMsg} />
    </div>
  );
};
