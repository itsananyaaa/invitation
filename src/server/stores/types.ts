export type StorageKind = "remote" | "server-local" | "device-only";

export interface ReplyRecord {
  id: string;
  nameHash: string;
  clientRequestId: string;
  guestName: string;
  attending: boolean;
  guestCount: number;
  events: string[];
  mealPreference: string;
  dietary: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicBlessingLamp {
  id: string;
  text: string;
  name?: string;
  createdAt: string;
}

export interface StoredBlessingLamp extends PublicBlessingLamp {
  hidden?: boolean;
  clientRequestId?: string;
}

export interface BlessingsState {
  count: number;
  lamps: StoredBlessingLamp[];
}

export interface ReplyStore {
  readonly kind: StorageKind;
  upsertReply(record: Omit<ReplyRecord, "id" | "createdAt" | "updatedAt">): Promise<ReplyRecord>;
  listReplies(): Promise<ReplyRecord[]>;
}

export interface BlessingStore {
  readonly kind: StorageKind;
  getPublic(limit: number): Promise<{ count: number; lamps: PublicBlessingLamp[] }>;
  incrementPetals(n: number): Promise<{ count: number }>;
  addLamp(lamp: {
    text: string;
    name?: string;
    clientRequestId: string;
  }): Promise<{ count: number; lamp: PublicBlessingLamp }>;
  hideLamp(id: string): Promise<boolean>;
}
