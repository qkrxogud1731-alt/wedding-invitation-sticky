import React, { useMemo, useState } from "react";
import { MessageSquare, Phone, X } from "lucide-react";
import type { SideInfo, WeddingData } from "../data/wedding";
import { useReveal } from "../hooks/useReveal";
import { OvalBadge } from "./Decorations";

interface InviteSectionProps {
  data: WeddingData;
}

interface ContactEntry {
  roleLabel: string;
  name: string;
  phone: string;
}

function collectValidContacts(side: SideInfo, prefix: string): ContactEntry[] {
  const list: ContactEntry[] = [];
  if (side.phone.trim()) {
    list.push({ roleLabel: prefix, name: side.name, phone: side.phone.trim() });
  }
  if (side.father.phone.trim()) {
    list.push({
      roleLabel: `${prefix} 아버지`,
      name: side.father.name,
      phone: side.father.phone.trim(),
    });
  }
  if (side.mother.phone.trim()) {
    list.push({
      roleLabel: `${prefix} 어머니`,
      name: side.mother.name,
      phone: side.mother.phone.trim(),
    });
  }
  return list;
}

export const InviteSection: React.FC<InviteSectionProps> = ({ data }) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const [contactOpen, setContactOpen] = useState(false);

  const groomContacts = useMemo(
    () => collectValidContacts(data.groom, "신랑"),
    [data.groom]
  );
  const brideContacts = useMemo(
    () => collectValidContacts(data.bride, "신부"),
    [data.bride]
  );

  const hasAnyContact =
    data.features.accountAndContact &&
    (groomContacts.length > 0 || brideContacts.length > 0);

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#242424] px-6 pt-12 pb-14 text-center`}
    >
      <OvalBadge label="INVITATION" />

      <h2 className="mt-5 text-[21px] font-semibold tracking-[-0.01em] text-[#F7F7F5]">
        {data.greeting.title}
      </h2>

      <div className="mt-7 space-y-2 text-[15px] leading-[1.9] font-normal break-keep text-[#EAEAE6]">
        {data.greeting.body.map((line, idx) =>
          line.trim() === "" ? (
            <div key={idx} className="h-2.5" aria-hidden="true" />
          ) : (
            <p key={idx}>{line}</p>
          )
        )}
      </div>

      {/* Vertical Hairline Divider */}
      <div className="mx-auto my-10 h-14 w-px bg-white/40" aria-hidden="true" />

      {/* Parents & Couple Lineage */}
      <div className="mx-auto inline-grid gap-y-2.5 text-[15px]">
        <div className="grid grid-cols-[1fr_54px_auto] items-center gap-x-2">
          <span className="text-right font-medium text-[#F7F7F5]">
            {data.groom.father.name} · {data.groom.mother.name}
          </span>
          <span className="text-center text-[13.5px] text-[#A7A9A4]">
            의 {data.groom.relation}
          </span>
          <strong className="text-left font-semibold text-[#F7F7F5]">
            {data.groom.name.slice(-2)}
          </strong>
        </div>

        <div className="grid grid-cols-[1fr_54px_auto] items-center gap-x-2">
          <span className="text-right font-medium text-[#F7F7F5]">
            {data.bride.father.name} · {data.bride.mother.name}
          </span>
          <span className="text-center text-[13.5px] text-[#A7A9A4]">
            의 {data.bride.relation}
          </span>
          <strong className="text-left font-semibold text-[#F7F7F5]">
            {data.bride.name.slice(-2)}
          </strong>
        </div>
      </div>

      {/* Conditional Contact Trigger (hidden when phones are empty) */}
      {hasAnyContact && (
        <div className="mt-7">
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="inline-flex items-center gap-2 rounded-[12px] border border-white/18 bg-[#323030] px-5 py-2.5 text-[13px] font-medium text-[#F7F7F5] transition hover:bg-[#3C3A3A] cursor-pointer"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>혼주 · 신랑신부에게 연락하기</span>
          </button>
        </div>
      )}

      {/* White Modal matching Sticky-Love Modal UI */}
      {hasAnyContact && contactOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setContactOpen(false)}
        >
          <div
            className="w-full max-w-[360px] rounded-[20px] bg-white p-6 text-left text-[#181818] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <div>
                <p className="text-[11px] font-medium tracking-wider text-gray-400 uppercase">
                  CONTACT
                </p>
                <h3 className="mt-0.5 text-[18px] font-semibold text-[#181818]">
                  연락하기
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="닫기"
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {[
                { label: "신랑측", items: groomContacts },
                { label: "신부측", items: brideContacts },
              ]
                .filter((g) => g.items.length > 0)
                .map((group) => (
                  <div key={group.label}>
                    <p className="mb-1.5 text-xs font-semibold text-gray-500">
                      {group.label}
                    </p>
                    <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 px-3.5">
                      {group.items.map((p) => (
                        <div
                          key={`${p.roleLabel}-${p.name}`}
                          className="flex items-center justify-between py-2.5"
                        >
                          <div>
                            <span className="text-[11px] text-gray-400">
                              {p.roleLabel}
                            </span>
                            <p className="text-sm font-semibold text-[#181818]">
                              {p.name}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <a
                              href={`tel:${p.phone}`}
                              aria-label={`${p.name}에게 전화`}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-[#181818] hover:bg-gray-200"
                            >
                              <Phone className="h-3.5 w-3.5" />
                            </a>
                            <a
                              href={`sms:${p.phone}`}
                              aria-label={`${p.name}에게 문자`}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-[#181818] hover:bg-gray-200"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
