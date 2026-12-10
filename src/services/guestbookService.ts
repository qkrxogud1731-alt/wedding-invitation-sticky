import type { GuestbookEntry, GuestbookInput } from "../types/community";
import { communityStorage } from "./storageAdapter";

export async function fetchGuestbookEntries(): Promise<GuestbookEntry[]> {
  return communityStorage.listGuestbook();
}

export async function createGuestbookMessage(
  input: GuestbookInput
): Promise<GuestbookEntry> {
  if (!input.author.trim()) {
    throw new Error("성함을 입력해 주세요.");
  }
  if (!input.password.trim()) {
    throw new Error("삭제 시 사용할 비밀번호를 입력해 주세요.");
  }
  if (!input.message.trim()) {
    throw new Error("축하 메시지를 입력해 주세요.");
  }
  return communityStorage.addGuestbook(input);
}

export async function deleteGuestbookMessage(
  id: string,
  password: string
): Promise<boolean> {
  if (!password.trim()) {
    throw new Error("비밀번호를 입력해 주세요.");
  }
  return communityStorage.removeGuestbook(id, password);
}
