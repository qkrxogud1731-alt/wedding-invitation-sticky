import React, { useEffect, useState } from "react";
import { Menu, Pencil, Trash2, X } from "lucide-react";
import {
  createGuestbookMessage,
  deleteGuestbookMessage,
  fetchGuestbookEntries,
} from "../services/guestbookService";
import type { GuestbookEntry } from "../types/community";
import { useReveal } from "../hooks/useReveal";
import { OvalBadge } from "./Decorations";

interface StickyGuestbookSectionProps {
  onNotify: (msg: string) => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

export const StickyGuestbookSection: React.FC<StickyGuestbookSectionProps> = ({
  onNotify,
}) => {
  const { ref, visible } = useReveal<HTMLElement>();
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [writeOpen, setWriteOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [deletePw, setDeletePw] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetchGuestbookEntries()
      .then((list) => {
        if (active) setEntries(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    try {
      setLoading(true);
      const created = await createGuestbookMessage({
        author,
        password,
        message,
      });
      setEntries((prev) => [created, ...prev]);
      setAuthor("");
      setMessage("");
      setPassword("");
      setWriteOpen(false);
      onNotify("방명록이 등록되었습니다.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "방명록 등록에 실패했습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteId || loading) return;
    try {
      setLoading(true);
      const ok = await deleteGuestbookMessage(deleteId, deletePw);
      if (!ok) {
        onNotify("비밀번호가 일치하지 않습니다.");
        return;
      }
      setEntries((prev) => prev.filter((item) => item.id !== deleteId));
      setDeleteId(null);
      setDeletePw("");
      onNotify("방명록이 삭제되었습니다.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "삭제에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const previewEntries = entries.slice(0, 3);

  return (
    <section
      ref={ref}
      className={`sticky-reveal ${visible ? "is-visible" : ""} bg-[#242424] px-4 pt-14 pb-10 text-center`}
    >
      <OvalBadge label="BOARDS" />

      <h2 className="mt-5 text-[21px] font-semibold text-[#F7F7F5]">방명록</h2>

      {/* Preview Cards or Empty Message matching Sticky-Love */}
      <div className="mx-auto mt-9 max-w-[368px]">
        {entries.length === 0 ? (
          <p className="py-7 text-[14.5px] text-[#8E908C]">
            남겨진 방명록이 없습니다.
          </p>
        ) : (
          <div className="mb-6 space-y-2.5 text-left">
            {previewEntries.map((item) => (
              <article
                key={item.id}
                className="rounded-[12px] border border-white/12 bg-[#2C2B2B] px-4 py-3.5"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-[13.5px] font-semibold text-[#F7F7F5]">
                    {item.author}
                  </strong>
                  <div className="flex items-center gap-2">
                    <span className="text-[11.5px] text-[#9A9C98]">
                      {formatShortDate(item.createdAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteId(item.id);
                        setDeletePw("");
                      }}
                      aria-label="삭제"
                      className="text-[#8E908C] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-[#D6D7D3]">
                  {item.message}
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Side-by-Side "전체 보기" & "작성하기" Buttons matching Sticky-Love */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setAllOpen(true)}
            className="flex h-[52px] items-center justify-between rounded-[12px] border border-white/15 bg-[#2C2B2B] px-5 text-[14px] font-semibold text-[#F7F7F5] transition hover:bg-[#353333] cursor-pointer"
          >
            <span>전체 보기</span>
            <Menu className="h-4 w-4 text-white/80" />
          </button>

          <button
            type="button"
            onClick={() => setWriteOpen(true)}
            className="flex h-[52px] items-center justify-between rounded-[12px] border border-white/15 bg-[#2C2B2B] px-5 text-[14px] font-semibold text-[#F7F7F5] transition hover:bg-[#353333] cursor-pointer"
          >
            <span>작성하기</span>
            <Pencil className="h-4 w-4 text-white/80" />
          </button>
        </div>
      </div>

      {/* White Write Modal matching Sticky-Love Guestbook Modal */}
      {writeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setWriteOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[356px] rounded-[20px] bg-white p-6 text-left text-[#181818] shadow-2xl"
          >
            <div className="border-b border-gray-100 pb-3.5">
              <h3 className="text-[17px] font-semibold text-[#181818]">방명록</h3>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="gb-author"
                  className="block text-[13px] font-medium text-[#333333]"
                >
                  작성자
                </label>
                <input
                  id="gb-author"
                  type="text"
                  required
                  maxLength={20}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="작성자"
                  className="mt-1.5 w-full rounded-[10px] border border-gray-200 px-3.5 py-2.5 text-[14px] text-[#181818] placeholder:text-gray-300 outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-content"
                  className="block text-[13px] font-medium text-[#333333]"
                >
                  내용
                </label>
                <textarea
                  id="gb-content"
                  rows={4}
                  required
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="내용 입력"
                  className="mt-1.5 w-full resize-none rounded-[10px] border border-gray-200 px-3.5 py-2.5 text-[14px] text-[#181818] placeholder:text-gray-300 outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-pw"
                  className="block text-[13px] font-medium text-[#333333]"
                >
                  비밀번호
                </label>
                <input
                  id="gb-pw"
                  type="password"
                  required
                  maxLength={16}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호 입력"
                  className="mt-1.5 w-full rounded-[10px] border border-gray-200 px-3.5 py-2.5 text-[14px] text-[#181818] placeholder:text-gray-300 outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 items-center gap-2 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setWriteOpen(false)}
                className="py-2.5 text-center text-[13.5px] font-medium text-gray-500 hover:text-[#181818] cursor-pointer"
              >
                닫기
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-[12px] bg-[#111111] py-3 text-[13.5px] font-semibold text-white transition hover:bg-black disabled:opacity-50 cursor-pointer"
              >
                저장하기
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Full List Modal ("전체 보기") */}
      {allOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setAllOpen(false)}
        >
          <div
            className="max-h-[82svh] w-full max-w-[360px] overflow-y-auto rounded-[20px] bg-white p-6 text-left text-[#181818] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
              <h3 className="text-[17px] font-semibold text-[#181818]">
                전체 방명록 ({entries.length})
              </h3>
              <button
                type="button"
                onClick={() => setAllOpen(false)}
                aria-label="닫기"
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {entries.length === 0 ? (
              <p className="py-12 text-center text-sm text-gray-400">
                남겨진 방명록이 없습니다.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-gray-100">
                {entries.map((item) => (
                  <div key={item.id} className="py-3.5">
                    <div className="flex items-center justify-between">
                      <strong className="text-sm font-semibold text-[#181818]">
                        {item.author}
                      </strong>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">
                          {formatShortDate(item.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAllOpen(false);
                            setDeleteId(item.id);
                            setDeletePw("");
                          }}
                          className="text-gray-400 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-gray-600">
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Password Modal */}
      {deleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setDeleteId(null)}
        >
          <form
            onSubmit={handleDelete}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[320px] rounded-[20px] bg-white p-5 text-left text-[#181818] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold">방명록 삭제</h3>
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="p-1 text-gray-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-500">
              작성 시 설정한 비밀번호를 입력해 주세요.
            </p>
            <input
              type="password"
              required
              autoFocus
              value={deletePw}
              onChange={(e) => setDeletePw(e.target.value)}
              placeholder="비밀번호 입력"
              className="mt-3 w-full rounded-[10px] border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-3 w-full rounded-[10px] bg-[#111111] py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              삭제하기
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
