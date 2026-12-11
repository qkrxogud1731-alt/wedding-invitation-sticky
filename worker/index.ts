/// <reference path="../worker-configuration.d.ts" />

export interface WorkerEnv extends Env {
  ADMIN_PASSWORD?: string;
}

interface BoardRow {
  id: string;
  name: string;
  password_hash?: string;
  message: string;
  created_at: string;
}

interface RsvpRow {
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

const DEFAULT_ADMIN_PASSWORD = "0619";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i += 1) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

function isAdminAuthorized(request: Request, env: WorkerEnv): boolean {
  const expected = (env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD).trim();
  const provided = (request.headers.get("X-Admin-Password") || "").trim();
  if (!provided) return false;
  return constantTimeEqual(provided, expected);
}

async function parseJsonBody<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";

    if (!pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    try {
      // 1) Admin login verification: POST /api/admin/login
      if (pathname === "/api/admin/login" && request.method === "POST") {
        const body = await parseJsonBody<{ password?: string }>(request);
        const expected = (env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD).trim();
        const provided = (body?.password || "").trim();
        if (!provided || !constantTimeEqual(provided, expected)) {
          return jsonResponse({ error: "비밀번호가 올바르지 않습니다." }, 401);
        }
        return jsonResponse({ ok: true });
      }

      // 2) Guestbook (BOARDS): GET /api/boards
      if (pathname === "/api/boards" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT id, name, message, created_at FROM boards ORDER BY created_at DESC LIMIT 200"
        ).all<BoardRow>();

        return jsonResponse(results ?? []);
      }

      // 3) Guestbook (BOARDS): POST /api/boards
      if (pathname === "/api/boards" && request.method === "POST") {
        const body = await parseJsonBody<{
          name?: string;
          author?: string;
          password?: string;
          message?: string;
        }>(request);

        const name = (body?.name ?? body?.author ?? "").trim().slice(0, 30);
        const password = (body?.password ?? "").trim().slice(0, 32);
        const message = (body?.message ?? "").trim().slice(0, 500);

        if (!name || !password || !message) {
          return jsonResponse(
            { error: "작성자, 비밀번호, 내용을 모두 입력해 주세요." },
            400
          );
        }

        const id = crypto.randomUUID();
        const passwordHash = await sha256Hex(password);
        const createdAt = new Date().toISOString();

        await env.DB.prepare(
          "INSERT INTO boards (id, name, password_hash, message, created_at) VALUES (?, ?, ?, ?, ?)"
        )
          .bind(id, name, passwordHash, message, createdAt)
          .run();

        return jsonResponse(
          { id, name, message, created_at: createdAt },
          201
        );
      }

      // 4) Guestbook (BOARDS): DELETE /api/boards/:id (or ?id=...)
      if (
        (pathname === "/api/boards" || pathname.startsWith("/api/boards/")) &&
        request.method === "DELETE"
      ) {
        const id =
          pathname.startsWith("/api/boards/")
            ? decodeURIComponent(pathname.slice("/api/boards/".length))
            : (url.searchParams.get("id") ?? "");

        if (!id) {
          return jsonResponse({ error: "삭제할 항목 ID가 필요합니다." }, 400);
        }

        const adminBypass = isAdminAuthorized(request, env);

        if (!adminBypass) {
          const body = await parseJsonBody<{ password?: string }>(request);
          const password = (body?.password ?? "").trim();
          if (!password) {
            return jsonResponse({ error: "비밀번호를 입력해 주세요." }, 400);
          }

          const existing = await env.DB.prepare(
            "SELECT password_hash FROM boards WHERE id = ?"
          )
            .bind(id)
            .first<{ password_hash: string }>();

          if (!existing) {
            return jsonResponse({ error: "항목을 찾을 수 없습니다." }, 404);
          }

          const incomingHash = await sha256Hex(password);
          if (!constantTimeEqual(incomingHash, existing.password_hash)) {
            return jsonResponse({ error: "비밀번호가 일치하지 않습니다." }, 403);
          }
        }

        await env.DB.prepare("DELETE FROM boards WHERE id = ?").bind(id).run();
        return jsonResponse({ ok: true });
      }

      // 5) RSVP: POST /api/rsvp
      if (pathname === "/api/rsvp" && request.method === "POST") {
        const body = await parseJsonBody<{
          side?: string;
          name?: string;
          guestName?: string;
          phone?: string;
          attendance?: boolean | number;
          attending?: boolean;
          meal?: string;
          guest_count?: number;
          companionCount?: number;
          memo?: string;
          message?: string;
        }>(request);

        const side = body?.side === "bride" ? "bride" : "groom";
        const name = (body?.name ?? body?.guestName ?? "").trim().slice(0, 30);
        const phone = (body?.phone ?? "").trim().slice(0, 30);
        const isAttending =
          typeof body?.attendance === "boolean"
            ? body.attendance
            : typeof body?.attendance === "number"
              ? body.attendance === 1
              : body?.attending !== false;
        const attendance = isAttending ? 1 : 0;
        const meal =
          body?.meal === "no" || body?.meal === "undecided" ? body.meal : "yes";
        const rawCount =
          typeof body?.guest_count === "number"
            ? body.guest_count
            : typeof body?.companionCount === "number"
              ? body.companionCount + 1
              : 1;
        const guestCount = Math.max(1, Math.min(20, Math.round(rawCount)));
        const memo = (body?.memo ?? body?.message ?? "").trim().slice(0, 300);

        if (!name) {
          return jsonResponse({ error: "성함을 입력해 주세요." }, 400);
        }

        const id = crypto.randomUUID();
        const createdAt = new Date().toISOString();

        await env.DB.prepare(
          "INSERT INTO rsvp (id, side, name, phone, attendance, meal, guest_count, memo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        )
          .bind(
            id,
            side,
            name,
            phone,
            attendance,
            meal,
            guestCount,
            memo,
            createdAt
          )
          .run();

        return jsonResponse(
          {
            id,
            side,
            name,
            phone,
            attendance,
            meal,
            guest_count: guestCount,
            memo,
            created_at: createdAt,
          },
          201
        );
      }

      // 6) RSVP Admin Read: GET /api/rsvp (requires X-Admin-Password)
      if (pathname === "/api/rsvp" && request.method === "GET") {
        if (!isAdminAuthorized(request, env)) {
          return jsonResponse({ error: "관리자 인증이 필요합니다." }, 401);
        }

        const { results } = await env.DB.prepare(
          "SELECT id, side, name, phone, attendance, meal, guest_count, memo, created_at FROM rsvp ORDER BY created_at DESC LIMIT 1000"
        ).all<RsvpRow>();

        const records = results ?? [];

        let attendingResponses = 0;
        let notAttendingResponses = 0;
        let totalGuests = 0;
        let groomGuests = 0;
        let brideGuests = 0;
        let mealYesGuests = 0;
        let mealNoGuests = 0;
        let mealUndecidedGuests = 0;

        for (const r of records) {
          const count = Number(r.guest_count) || 1;
          if (r.attendance === 1) {
            attendingResponses += 1;
            totalGuests += count;
            if (r.side === "groom") groomGuests += count;
            else brideGuests += count;

            if (r.meal === "yes") mealYesGuests += count;
            else if (r.meal === "no") mealNoGuests += count;
            else mealUndecidedGuests += count;
          } else {
            notAttendingResponses += 1;
          }
        }

        return jsonResponse({
          records,
          stats: {
            totalResponses: records.length,
            attendingResponses,
            notAttendingResponses,
            totalGuests,
            groomGuests,
            brideGuests,
            mealYesGuests,
            mealNoGuests,
            mealUndecidedGuests,
          },
        });
      }

      // 7) RSVP Admin Delete: DELETE /api/rsvp/:id
      if (pathname.startsWith("/api/rsvp/") && request.method === "DELETE") {
        if (!isAdminAuthorized(request, env)) {
          return jsonResponse({ error: "관리자 인증이 필요합니다." }, 401);
        }
        const id = decodeURIComponent(pathname.slice("/api/rsvp/".length));
        if (!id) {
          return jsonResponse({ error: "삭제할 ID가 필요합니다." }, 400);
        }
        await env.DB.prepare("DELETE FROM rsvp WHERE id = ?").bind(id).run();
        return jsonResponse({ ok: true });
      }

      return jsonResponse({ error: "Not Found" }, 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          level: "error",
          event: "api_unhandled_error",
          path: pathname,
          method: request.method,
          message: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse(
        { error: "서버 처리 중 오류가 발생했습니다." },
        500
      );
    }
  },
} satisfies ExportedHandler<WorkerEnv>;
