import React, { useMemo, useState } from "react";
import { ChevronDown, Copy } from "lucide-react";
import type { AccountInfo, WeddingData } from "../data/wedding";
import { useReveal } from "../hooks/useReveal";
import { OvalBadge } from "./Decorations";

interface StickyAccountSectionProps {
  data: WeddingData;
  onNotify: (msg: string) => void;
}

function filterValidAccounts(accounts: AccountInfo[]): AccountInfo[] {
  return accounts.filter(
    (acc) => acc.bank.trim() !== "" && acc.number.trim() !== ""
  );
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export const StickyAccountSection: React.FC<StickyAccountSectionProps> = ({
  data,
  onNotify,
}) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const [openMap, setOpenMap] = useState<{ groom: boolean; bride: boolean }>({
    groom: false,
    bride: false,
  });

  const groomAccounts = useMemo(
    () => filterValidAccounts(data.groom.accounts),
    [data.groom.accounts]
  );

  const brideAccounts = useMemo(
    () => filterValidAccounts(data.bride.accounts),
    [data.bride.accounts]
  );

  // 계좌 데이터가 비어 있는 동안에는 섹션 전체를 숨김 (추후 wedding.ts에 입력 시 자동 노출)
  if (
    !data.features.accountAndContact ||
    (groomAccounts.length === 0 && brideAccounts.length === 0)
  ) {
    return null;
  }

  const handleCopy = async (acc: AccountInfo) => {
    const ok = await copyTextSafe(`${acc.bank} ${acc.number}`);
    if (ok) {
      onNotify(`${acc.holder}님 계좌번호가 복사되었습니다.`);
    } else {
      onNotify("계좌번호 복사에 실패했습니다.");
    }
  };

  const groups = [
    {
      key: "groom" as const,
      title: "신랑측 계좌번호",
      badge: "GROOM",
      items: groomAccounts,
    },
    {
      key: "bride" as const,
      title: "신부측 계좌번호",
      badge: "BRIDE",
      items: brideAccounts,
    },
  ].filter((g) => g.items.length > 0);

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#242424] px-4 py-14 text-center`}
    >
      <OvalBadge label="ACCOUNT" />

      <h2 className="mt-5 text-[21px] font-semibold text-[#F7F7F5]">
        마음 전하실 곳
      </h2>

      <p className="mt-3 text-[14px] leading-[1.75] text-[#C5C6C2]">
        참석이 어려우신 분들을 위해
        <br />
        축하의 마음을 전하실 곳을 안내해 드립니다.
      </p>

      <div className="mx-auto mt-8 max-w-[368px] space-y-3.5 text-left">
        {groups.map((group) => {
          const isOpen = openMap[group.key];
          return (
            <div
              key={group.key}
              className="overflow-hidden rounded-[14px] border border-white/14 bg-[#2C2B2B] transition-colors"
            >
              {/* Accordion Header */}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpenMap((prev) => ({
                    ...prev,
                    [group.key]: !prev[group.key],
                  }))
                }
                className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-[#343232] cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#E46C83]"
                  />
                  <span className="text-[14.5px] font-semibold text-[#F7F7F5]">
                    {group.title}
                  </span>
                  <span className="font-oval-serif text-[11px] tracking-[0.12em] text-[#F7A8B8]/80">
                    {group.badge}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-[#F7A8B8] transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Accordion Body */}
              {isOpen && (
                <div className="divide-y divide-white/10 border-t border-white/10 bg-[#272626] px-5">
                  {group.items.map((acc, idx) => (
                    <div
                      key={`${group.key}-${acc.role}-${idx}`}
                      className="flex items-center justify-between gap-3 py-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 text-[13.5px]">
                          <span className="font-medium text-[#F7A8B8]">
                            {acc.role}
                          </span>
                          <span className="text-white/30">·</span>
                          <strong className="font-semibold text-[#F7F7F5]">
                            {acc.holder}
                          </strong>
                        </div>
                        <p className="truncate text-[13px] text-[#D6D7D3]">
                          <span className="text-[#A7A9A4]">{acc.bank}</span>{" "}
                          <span className="font-medium tracking-wide text-[#F0F0EE]">
                            {acc.number}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(acc)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#F7A8B8]/40 bg-[#323030] px-3.5 py-1.5 text-[12px] font-semibold text-[#F7F7F5] transition hover:border-[#F7A8B8] hover:bg-[#E46C83]/20 cursor-pointer"
                      >
                        <Copy className="h-3 w-3 text-[#F7A8B8]" />
                        <span>복사하기</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
