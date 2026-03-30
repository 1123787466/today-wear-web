import Dexie, { type Table } from "dexie";

export interface GarmentRecord {
  id: string;
  createdAt: number;
  slot: string;
  extraTags: string[];
  /** Stored as Blob in IndexedDB */
  imageBlob: Blob;
  /** 用户备注 */
  note?: string;
  /** 自定义分类 */
  customCategory?: string;
}

export interface CommunityComment {
  id: string;
  text: string;
  createdAt: number;
}

export interface CommunityPostRecord {
  id: string;
  createdAt: number;
  authorNickname: string;
  content: string;
  /** 发帖时关联的单品 id（可选） */
  outfitGarmentIds: string[];
  likeCount: number;
  comments: CommunityComment[];
  /** 作者ID */
  authorId?: string;
}

class TodayWearDB extends Dexie {
  garments!: Table<GarmentRecord, string>;
  communityPosts!: Table<CommunityPostRecord, string>;

  constructor() {
    super("TodayWearDB");
    this.version(1).stores({
      garments: "id, createdAt, slot",
    });
    this.version(2).stores({
      garments: "id, createdAt, slot",
      communityPosts: "id, createdAt, authorNickname",
    });
  }
}

export const db = new TodayWearDB();

export async function listGarments(): Promise<GarmentRecord[]> {
  return db.garments.orderBy("createdAt").reverse().toArray();
}

export async function getGarment(id: string): Promise<GarmentRecord | undefined> {
  return db.garments.get(id);
}

export async function addGarment(record: GarmentRecord): Promise<void> {
  await db.garments.put(record);
}

export async function updateGarment(record: GarmentRecord): Promise<void> {
  await db.garments.put(record);
}

export async function deleteGarment(id: string): Promise<void> {
  await db.garments.delete(id);
}

export async function listCommunityPosts(): Promise<CommunityPostRecord[]> {
  return db.communityPosts.orderBy("createdAt").reverse().toArray();
}

export async function addCommunityPost(
  record: CommunityPostRecord,
): Promise<void> {
  await db.communityPosts.put(record);
}

export async function updateCommunityPost(
  record: CommunityPostRecord,
): Promise<void> {
  await db.communityPosts.put(record);
}

export async function getCommunityPost(
  id: string,
): Promise<CommunityPostRecord | undefined> {
  return db.communityPosts.get(id);
}
