export type WeddingSide = "groom" | "bride";
export type MealOption = "yes" | "no" | "undecided";

export interface RsvpInput {
  side: WeddingSide;
  attending: boolean;
  guestName: string;
  phone?: string;
  companionCount: number;
  meal: MealOption;
  message?: string;
}

export interface RsvpRecord extends RsvpInput {
  id: string;
  createdAt: string;
}

export interface GuestbookInput {
  author: string;
  password: string;
  message: string;
}

export interface GuestbookEntry {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

export interface CommunityStorageAdapter {
  submitRsvp(input: RsvpInput): Promise<RsvpRecord>;
  listGuestbook(): Promise<GuestbookEntry[]>;
  addGuestbook(input: GuestbookInput): Promise<GuestbookEntry>;
  removeGuestbook(id: string, password: string): Promise<boolean>;
}
