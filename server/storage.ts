import {
  users,
  userImages,
  type User,
  type UpsertUser,
  type UserImage,
  type UpsertUserImage,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  saveUserImage(imageData: UpsertUserImage): Promise<UserImage>;
  getUserImages(userId: string): Promise<UserImage[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async saveUserImage(imageData: UpsertUserImage): Promise<UserImage> {
    const [image] = await db
      .insert(userImages)
      .values(imageData)
      .returning();
    return image;
  }

  async getUserImages(userId: string): Promise<UserImage[]> {
    return await db
      .select()
      .from(userImages)
      .where(eq(userImages.userId, userId))
      .orderBy(desc(userImages.createdAt));
  }
}

export const storage = new DatabaseStorage();
