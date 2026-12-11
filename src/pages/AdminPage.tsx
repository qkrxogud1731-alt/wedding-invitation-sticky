import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Download,
  Lock,
  LogOut,
  MessageSquare,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import { WEDDING_DATA } from "../data/wedding";

interface AdminRsvpRow {
  id: string;
  side: "groom" | "bride";
  name: string;
  phone: string;
  attendance: number;
  meal: "yes" | "no" | "undecided";
  guest_count: number;
  memo: string;
  created_at: string;
}

interface AdminRsvpStats {
  totalResponses: number;
  attendingResponses: number;
  notAttendingResponses: number;
  totalGuests: number;
  groomGuests: number;
  brideGuests: number;
  mealYesGuests: number;
  mealNoGuests: number;
  mealUndecidedGuests: number;
}

interface AdminBoardRow {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

const SESSION_KEY = "wedding_admin_pw_v1";

function formatKstDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const AdminPage: React.FC = () => {
  const [adminPassword, setAdminPassword] = useState<string>(() =>
    typeof window !== "undefined"
      ? window.sessionStorage.getItem(SESSION_KEY) ?? ""
      : ""
  );
  const [passwordInput, setPasswordInput] = useState("");
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"rsvp" | "boards">("rsvp");
  const [sideFilter, setSideFilter] = useState<"all" | "groom" | "bride">("all");
  const [attendFilter, setAttendFilter] = useState<"all" | "yes" | "no">("all");

  const [rsvpRows, setRsvpRows] = useState<AdminRsvpRow[]>([]);
  const [stats, setStats] = useState<AdminRsvpStats>({
    totalResponses: 0,
    attendingResponses: 0,
    notAttendingResponses: 0,
    totalGuests: 0,
    groomGuests: 0,
    brideGuests: 0,
    mealYesGuests: 0,
    mealNoGuests: 0,
    mealUndecidedGuests: 0,
  });
  const [boards, setBoards] = useState<AdminBoardRow[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAllData = useCallback(async (pw: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const [rsvpRes, boardsRes] = await Promise.all([
        fetch("/api/rsvp", {
          headers: { "X-Admin-Password": pw, Accept: "application/json" },
        }),
        fetch("/api/boards", { headers: { Accept: "application/json" } }),
      ]);

      if (rsvpRes.status === 401) {
        window.sessionStorage.removeItem(SESSION_KEY);
        setAuthenticated(false);
        setAuthError("관리자 비밀번호가 올바르지 않습니다.");
        return;
      }

      if (!rsvpRes.ok || !boardsRes.ok) {
        throw new Error("데이터를 불러오지 못했습니다.");
      }

      const rsvpJson = (await rsvpRes.json()) as {
        records: AdminRsvpRow[];
        stats: AdminRsvpStats;
      };
      const boardsJson = (await boardsRes.json()) as AdminBoardRow[];

      setRsvpRows(rsvpJson.records ?? []);
      setStats(rsvpJson.stats);
      setBoards(boardsJson ?? []);
      setAuthenticated(true);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "서버 연결 중 오류가 발생했습니다."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminPassword) {
      void loadAllData(adminPassword);
    }
  }, [adminPassword, loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const pw = passwordInput.trim();
    if (!pw) return;
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      if (!res.ok) {
        setAuthError("비밀번호가 올바르지 않습니다.");
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, pw);
      setAdminPassword(pw);
      setPasswordInput("");
    } catch {
      setAuthError("관리자 인증 서버에 연결할 수 없습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    setAdminPassword("");
    setAuthenticated(false);
    setRsvpRows([]);
    setBoards([]);
  };

  const handleDeleteBoard = async (id: string) => {
    if (!window.confirm("이 방명록을 삭제하시겠습니까?")) return;
    try {
      const res = await fetch(`/api/boards/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "X-Admin-Password": adminPassword },
      });
      if (!res.ok) throw new Error("삭제 실패");
      setBoards((prev) => prev.filter((item) => item.id !== id));
      setStatusMsg("방명록을 삭제했습니다.");
    } catch {
      setStatusMsg("방명록 삭제 중 오류가 발생했습니다.");
    }
  };

  const handleDeleteRsvp = async (id: string) => {
    if (!window.confirm("이 참석여부(RSVP) 응답을 삭제하시겠습니까?")) return;
    try {
      const res = await fetch(`/api/rsvp/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "X-Admin-Password": adminPassword },
      });
      if (!res.ok) throw new Error("삭제 실패");
      await loadAllData(adminPassword);
      setStatusMsg("RSVP 응답을 삭제했습니다.");
    } catch {
      setStatusMsg("RSVP 삭제 중 오류가 발생했습니다.");
    }
  };

  const filteredRsvp = useMemo(() => {
    return rsvpRows.filter((row) => {
      if (sideFilter !== "all" && row.side !== sideFilter) return false;
      if (attendFilter === "yes" && row.attendance !== 1) return false;
      if (attendFilter === "no" && row.attendance !== 0) return false;
      return true;
    });
  }, [rsvpRows, sideFilter, attendFilter]);

  const handleDownloadCsv = () => {
    const header = [
      "구분",
      "성함",
      "참석여부",
      "인원(명)",
      "식사여부",
      "연락처",
      "메모",
      "등록일시",
    ];
    const lines = [
      header.map(escapeCsvCell).join(","),
      ...filteredRsvp.map((r) =>
        [
          r.side === "groom" ? "신랑측" : "신부측",
          r.name,
          r.attendance === 1 ? "참석" : "불참",
          r.guest_count,
          r.meal === "yes" ? "식사예정" : r.meal === "no" ? "식사안함" : "미정",
          r.phone,
          r.memo,
          formatKstDateTime(r.created_at),
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    // UTF-8 BOM for Microsoft Excel Korean compatibility
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wedding-rsvp-${WEDDING_DATA.groom.englishName.toLowerCase()}-${WEDDING_DATA.bride.englishName.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#181818] px-4 text-[#F7F7F5]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-[360px] rounded-3xl border border-white/12 bg-[#242424] p-7 shadow-2xl"
        >
          <div className="flex items-center gap-2 text-[#F7A8B8]">
            <Lock className="h-4 w-4" />
            <span className="font-oval-serif text-xs tracking-[0.22em] uppercase">
              Admin Access
            </span>
          </div>
          <h1 className="mt-2 text-xl font-semibold text-white">
            청첩장 관리자 로그인
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A7A9A4]">
            {WEDDING_DATA.groom.name} ♥ {WEDDING_DATA.bride.name} RSVP 집계 및
            방명록 관리 페이지입니다.
          </p>

          <div className="mt-6">
            <label
              htmlFor="admin-pw"
              className="block text-xs font-medium text-[#D6D7D3]"
            >
              관리자 비밀번호
            </label>
            <input
              id="admin-pw"
              type="password"
              required
              autoFocus
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="비밀번호 입력"
              className="mt-2 w-full rounded-xl border border-white/18 bg-[#323030] px-4 py-3 text-sm text-white outline-none focus:border-[#E46C83]"
            />
          </div>

          {authError && (
            <p className="mt-3 rounded-xl bg-red-950/60 px-3.5 py-2 text-xs text-red-200">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-[#E46C83] py-3 text-sm font-semibold text-white transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "확인 중..." : "로그인"}
          </button>

          <div className="mt-5 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#A7A9A4] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>청첩장으로 돌아가기</span>
            </a>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#181818] px-4 py-8 text-[#F7F7F5]">
      <div className="mx-auto max-w-4xl">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-5">
          <div>
            <p className="font-oval-serif text-xs tracking-[0.22em] text-[#F7A8B8] uppercase">
              Wedding Admin Dashboard
            </p>
            <h1 className="mt-1 text-xl font-semibold text-white">
              {WEDDING_DATA.groom.name} ♥ {WEDDING_DATA.bride.name} 관리 페이지
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAllData(adminPassword)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#2C2B2B] px-3.5 py-2 text-xs font-medium text-[#F7F7F5] hover:bg-[#383636] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>새로고침</span>
            </button>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#2C2B2B] px-3.5 py-2 text-xs font-medium text-[#F7F7F5] hover:bg-[#383636]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>청첩장</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#2C2B2B] px-3.5 py-2 text-xs font-medium text-[#F7A8B8] hover:bg-[#383636] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>로그아웃</span>
            </button>
          </div>
        </header>

        {statusMsg && (
          <div className="mt-4 rounded-xl border border-[#F7A8B8]/30 bg-[#2C2B2B] px-4 py-2.5 text-xs text-[#F7A8B8]">
            {statusMsg}
          </div>
        )}

        {/* Summary KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/12 bg-[#242424] p-4">
            <p className="text-xs text-[#A7A9A4]">총 참석 예상 인원</p>
            <p className="mt-1.5 text-2xl font-bold text-[#F7A8B8]">
              {stats.totalGuests}명
            </p>
            <p className="mt-1 text-[11px] text-[#A7A9A4]">
              참석 {stats.attendingResponses}건 · 불참{" "}
              {stats.notAttendingResponses}건
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#242424] p-4">
            <p className="text-xs text-[#A7A9A4]">신랑측 / 신부측 (참석)</p>
            <p className="mt-1.5 text-2xl font-bold text-white">
              {stats.groomGuests} / {stats.brideGuests}
            </p>
            <p className="mt-1 text-[11px] text-[#A7A9A4]">
              신랑측 {stats.groomGuests}명 · 신부측 {stats.brideGuests}명
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#242424] p-4">
            <p className="text-xs text-[#A7A9A4]">식사 예정 인원</p>
            <p className="mt-1.5 text-2xl font-bold text-[#FCD592]">
              {stats.mealYesGuests}명
            </p>
            <p className="mt-1 text-[11px] text-[#A7A9A4]">
              식사안함 {stats.mealNoGuests}명 · 미정 {stats.mealUndecidedGuests}명
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#242424] p-4">
            <p className="text-xs text-[#A7A9A4]">축하 방명록</p>
            <p className="mt-1.5 text-2xl font-bold text-white">
              {boards.length}개
            </p>
            <p className="mt-1 text-[11px] text-[#A7A9A4]">
              총 RSVP 응답 {stats.totalResponses}건
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-white/12 bg-[#242424] p-1">
            <button
              type="button"
              onClick={() => setActiveTab("rsvp")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                activeTab === "rsvp"
                  ? "bg-[#E46C83] text-white"
                  : "text-[#A7A9A4] hover:text-white"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>참석여부 명단 ({rsvpRows.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("boards")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                activeTab === "boards"
                  ? "bg-[#E46C83] text-white"
                  : "text-[#A7A9A4] hover:text-white"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>방명록 관리 ({boards.length})</span>
            </button>
          </div>

          {activeTab === "rsvp" && (
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-black cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#F7A8B8]" />
              <span>CSV 다운로드</span>
            </button>
          )}
        </div>

        {/* Tab 1: RSVP Table */}
        {activeTab === "rsvp" && (
          <div className="mt-4 rounded-2xl border border-white/12 bg-[#242424] p-4">
            <div className="mb-4 flex flex-wrap gap-2">
              {(
                [
                  { v: "all", l: "전체 측" },
                  { v: "groom", l: "신랑측" },
                  { v: "bride", l: "신부측" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setSideFilter(opt.v)}
                  className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                    sideFilter === opt.v
                      ? "bg-white text-[#181818]"
                      : "bg-[#323030] text-[#D6D7D3]"
                  }`}
                >
                  {opt.l}
                </button>
              ))}

              <span className="mx-1 text-white/20">|</span>

              {(
                [
                  { v: "all", l: "참석·불참 전체" },
                  { v: "yes", l: "참석만" },
                  { v: "no", l: "불참만" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setAttendFilter(opt.v)}
                  className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                    attendFilter === opt.v
                      ? "bg-[#F7A8B8] text-[#181818]"
                      : "bg-[#323030] text-[#D6D7D3]"
                  }`}
                >
                  {opt.l}
                </button>
              ))}
            </div>

            {filteredRsvp.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#A7A9A4]">
                조건에 맞는 참석여부 응답이 없습니다.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/12 text-[#A7A9A4]">
                      <th className="px-3 py-2.5">구분</th>
                      <th className="px-3 py-2.5">성함</th>
                      <th className="px-3 py-2.5">참석</th>
                      <th className="px-3 py-2.5">인원</th>
                      <th className="px-3 py-2.5">식사</th>
                      <th className="px-3 py-2.5">연락처</th>
                      <th className="px-3 py-2.5">등록일시</th>
                      <th className="px-3 py-2.5 text-right">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 text-[#EAEAE6]">
                    {filteredRsvp.map((row) => (
                      <tr key={row.id} className="hover:bg-white/[0.03]">
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              row.side === "groom"
                                ? "bg-sky-900/60 text-sky-200"
                                : "bg-pink-900/60 text-pink-200"
                            }`}
                          >
                            {row.side === "groom" ? "신랑측" : "신부측"}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-semibold text-white">
                          {row.name}
                        </td>
                        <td className="px-3 py-3">
                          {row.attendance === 1 ? (
                            <span className="text-emerald-300">참석</span>
                          ) : (
                            <span className="text-gray-400">불참</span>
                          )}
                        </td>
                        <td className="px-3 py-3">{row.guest_count}명</td>
                        <td className="px-3 py-3">
                          {row.meal === "yes"
                            ? "식사예정"
                            : row.meal === "no"
                              ? "식사안함"
                              : "미정"}
                        </td>
                        <td className="px-3 py-3 text-[#C5C6C2]">
                          {row.phone || "-"}
                        </td>
                        <td className="px-3 py-3 text-[#A7A9A4]">
                          {formatKstDateTime(row.created_at)}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleDeleteRsvp(row.id)}
                            aria-label="응답 삭제"
                            className="rounded-lg p-1.5 text-[#A7A9A4] hover:bg-red-950/60 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Guestbook Management */}
        {activeTab === "boards" && (
          <div className="mt-4 space-y-2.5 rounded-2xl border border-white/12 bg-[#242424] p-4">
            {boards.length === 0 ? (
              <p className="py-12 text-center text-sm text-[#A7A9A4]">
                등록된 방명록이 없습니다.
              </p>
            ) : (
              boards.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#2C2B2B] p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm font-semibold text-white">
                        {item.name}
                      </strong>
                      <span className="text-[11px] text-[#A7A9A4]">
                        {formatKstDateTime(item.created_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-[#D6D7D3]">
                      {item.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteBoard(item.id)}
                    aria-label="방명록 삭제"
                    className="shrink-0 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-950/60 cursor-pointer"
                  >
                    삭제
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
