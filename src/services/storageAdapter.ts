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

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * 단순 비교용 해시 (정적 로컬 스토리지에 평문 비밀번호 노출 최소화)
 * 추후 Cloudflare D1 / Workers API 연동 시 서버 측 검증으로 대체됩니다.
 */
function simpleHash(value: string): string {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

const INITIAL_GUESTBOOK_SEED: StoredGuestbookRecord[] = [];

function readLocalGuestbook(): StoredGuestbookRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(GUESTBOOK_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        GUESTBOOK_STORAGE_KEY,
        JSON.stringify(INITIAL_GUESTBOOK_SEED)
      );
      return INITIAL_GUESTBOOK_SEED;
    }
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
    // 스토리지 용량 초과 또는 시크릿 모드 예외 무시
  }
}

/**
 * 1) 정적 호스팅(Cloudflare Pages 기본 정적 배포) 안전 로컬 어댑터
 * 빌드 타임(Node/SSR) 의존성이 전혀 없으며 브라우저에서 즉시 동작합니다.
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
 * 2) 외부 API / Cloudflare Workers / Pages Functions 연동 어댑터
 * 환경변수 VITE_API_BASE_URL 설정 시 자동으로 이 어댑터가 활성화됩니다.
 */
export class RemoteApiCommunityStorageAdapter implements CommunityStorageAdapter {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  async submitRsvp(input: RsvpInput): Promise<RsvpRecord> {
    const res = await fetch(`${this.baseUrl}/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      throw new Error(`RSVP 전송 실패 (${res.status})`);
    }
    return (await res.json()) as RsvpRecord;
  }

  async listGuestbook(): Promise<GuestbookEntry[]> {
    const res = await fetch(`${this.baseUrl}/guestbook`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      throw new Error(`방명록 조회 실패 (${res.status})`);
    }
    return (await res.json()) as GuestbookEntry[];
  }

  async addGuestbook(input: GuestbookInput): Promise<GuestbookEntry> {
    const res = await fetch(`${this.baseUrl}/guestbook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      throw new Error(`방명록 작성 실패 (${res.status})`);
    }
    return (await res.json()) as GuestbookEntry;
  }

  async removeGuestbook(id: string, password: string): Promise<boolean> {
    const res = await fetch(`${this.baseUrl}/guestbook/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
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
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (apiBaseUrl && apiBaseUrl.trim().length > 0) {
    return new RemoteApiCommunityStorageAdapter(apiBaseUrl.trim());
  }
  return new LocalCommunityStorageAdapter();
}

export const communityStorage: CommunityStorageAdapter = createStorageAdapter();
