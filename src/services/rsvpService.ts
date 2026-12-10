import type { RsvpInput, RsvpRecord } from "../types/community";
import { communityStorage } from "./storageAdapter";

export async function submitWeddingRsvp(input: RsvpInput): Promise<RsvpRecord> {
  if (!input.guestName.trim()) {
    throw new Error("성함을 입력해 주세요.");
  }
  return communityStorage.submitRsvp({
    ...input,
    guestName: input.guestName.trim(),
    phone: input.phone?.trim() ?? "",
    message: input.message?.trim() ?? "",
  });
}
