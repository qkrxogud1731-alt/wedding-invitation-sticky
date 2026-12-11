import type {
  CommunityStorageAdapter,
  GuestbookEntry,
  GuestbookInput,
  RsvpInput,
  RsvpRecord,
} from "../types/community";

const RSVP_STORAGE_KEY = "wedding_rsvp_records_v1";
const GUESTBOOK_STORAGE_KEY = "wedding_guestbook_records_v1";

interface StoredGuestbookRecord extends GuestbookEntry {
  passwordHash: string;
}

interface ApiBoardRow {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

interface ApiRsvpRow {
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

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function simpleHash(value: string): string {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

function readLocalGuestbook(): StoredGuestbookRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(GUESTBOOK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredGuestbookRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalGuestbook(records: StoredGuestbookRecord[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private mode exceptions
  }
}

/**
 * 1) 로컬 개발(Vite 단독 실행) 시 폴백용 LocalStorage 어댑터
 */
export class LocalCommunityStorageAdapter implements CommunityStorageAdapter {
  async submitRsvp(input: RsvpInput): Promise<RsvpRecord> {
    const record: RsvpRecord = {
      ...input,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };

    if (isBrowser()) {
      try {
        const prevRaw = window.localStorage.getItem(RSVP_STORAGE_KEY);
        const prev = prevRaw ? (JSON.parse(prevRaw) as RsvpRecord[]) : [];
        window.localStorage.setItem(
          RSVP_STORAGE_KEY,
          JSON.stringify([record, ...prev])
        );
      } catch {
        // Ignore private mode storage errors
      }
    }

    return record;
  }

  async listGuestbook(): Promise<GuestbookEntry[]> {
    const records = readLocalGuestbook();
    return records.map(({ id, author, message, createdAt }) => ({
      id,
      author,
      message,
      createdAt,
    }));
  }

  async addGuestbook(input: GuestbookInput): Promise<GuestbookEntry> {
    const records = readLocalGuestbook();
    const nextRecord: StoredGuestbookRecord = {
      id: generateId(),
      author: input.author.trim(),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
      passwordHash: simpleHash(input.password.trim()),
    };

    writeLocalGuestbook([nextRecord, ...records]);

    return {
      id: nextRecord.id,
      author: nextRecord.author,
      message: nextRecord.message,
      createdAt: nextRecord.createdAt,
    };
  }

  async removeGuestbook(id: string, password: string): Promise<boolean> {
    const records = readLocalGuestbook();
    const target = records.find((item) => item.id === id);
    if (!target) return false;
    if (target.passwordHash !== simpleHash(password.trim())) {
      return false;
    }
    writeLocalGuestbook(records.filter((item) => item.id !== id));
    return true;
  }
}

/**
 * 2) Cloudflare Workers + D1 중앙 DB 연동 어댑터 (/api/boards, /api/rsvp)
 */
export class RemoteApiCommunityStorageAdapter implements CommunityStorageAdapter {
  private readonly baseUrl: string;

  constructor(baseUrl = "/api") {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  async submitRsvp(input: RsvpInput): Promise<RsvpRecord> {
    const res = await fetch(`${this.baseUrl}/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        side: input.side,
        name: input.guestName,
        phone: input.phone ?? "",
        attendance: input.attending ? 1 : 0,
        meal: input.meal,
        guest_count: Math.max(1, (input.companionCount ?? 0) + 1),
        memo: input.message ?? "",
      }),
    });

    if (!res.ok) {
      const errData = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(errData?.error || `RSVP 전송 실패 (${res.status})`);
    }

    const row = (await res.json()) as ApiRsvpRow;
    return {
      id: row.id,
      side: row.side,
      attending: row.attendance === 1,
      guestName: row.name,
      phone: row.phone,
      companionCount: Math.max(0, (row.guest_count || 1) - 1),
      meal: row.meal,
      message: row.memo,
      createdAt: row.created_at,
    };
  }

  async listGuestbook(): Promise<GuestbookEntry[]> {
    const res = await fetch(`${this.baseUrl}/boards`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      throw new Error(`방명록 조회 실패 (${res.status})`);
    }
    const rows = (await res.json()) as ApiBoardRow[];
    return rows.map((row) => ({
      id: row.id,
      author: row.name,
      message: row.message,
      createdAt: row.created_at,
    }));
  }

  async addGuestbook(input: GuestbookInput): Promise<GuestbookEntry> {
    const res = await fetch(`${this.baseUrl}/boards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: input.author.trim(),
        password: input.password.trim(),
        message: input.message.trim(),
      }),
    });
    if (!res.ok) {
      const errData = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(errData?.error || `방명록 작성 실패 (${res.status})`);
    }
    const row = (await res.json()) as ApiBoardRow;
    return {
      id: row.id,
      author: row.name,
      message: row.message,
      createdAt: row.created_at,
    };
  }

  async removeGuestbook(id: string, password: string): Promise<boolean> {
    const res = await fetch(`${this.baseUrl}/boards/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: password.trim() }),
    });
    if (res.status === 401 || res.status === 403) {
      return false;
    }
    if (!res.ok) {
      throw new Error(`방명록 삭제 실패 (${res.status})`);
    }
    return true;
  }
}

function createStorageAdapter(): CommunityStorageAdapter {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (configured) {
    return new RemoteApiCommunityStorageAdapter(configured);
  }

  // 로컬 Vite 단독 개발 서버(localhost:5174)에서는 LocalStorage, 배포/Worker 환경에서는 /api D1 연동
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1") &&
    window.location.port === "5174"
  ) {
    return new LocalCommunityStorageAdapter();
  }

  return new RemoteApiCommunityStorageAdapter("/api");
}

export const communityStorage: CommunityStorageAdapter = createStorageAdapter();
