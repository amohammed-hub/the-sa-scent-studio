import { eq, desc, sql, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, fragrances, orders, orderItems, wishlist, type InsertFragrance, type InsertOrder, type InsertOrderItem } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ===== USER QUERIES =====

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ===== FRAGRANCE QUERIES =====

export async function getAllFragrances() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fragrances).orderBy(desc(fragrances.createdAt));
}

export async function getFeaturedFragrances() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fragrances).where(eq(fragrances.featured, 1)).orderBy(desc(fragrances.createdAt));
}

export async function getFragranceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(fragrances).where(eq(fragrances.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createFragrance(data: InsertFragrance) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(fragrances).values(data);
  return result;
}

export async function updateFragrance(id: number, data: Partial<InsertFragrance>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(fragrances).set(data).where(eq(fragrances.id, id));
}

export async function deleteFragrance(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(fragrances).where(eq(fragrances.id, id));
}

// ===== ORDER QUERIES =====

export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(data);
  return result;
}

export async function createOrderItems(items: InsertOrderItem[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(orderItems).values(items);
}

export async function getOrdersByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function getOrderItemsByOrderId(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function updateOrderStatus(id: number, status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set({ status }).where(eq(orders.id, id));
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateOrderPaymentStatus(id: number, paymentStatus: "unpaid" | "paid" | "refunded", stripePaymentIntentId?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { paymentStatus };
  if (stripePaymentIntentId) {
    updateData.stripePaymentIntentId = stripePaymentIntentId;
  }
  await db.update(orders).set(updateData).where(eq(orders.id, id));
}

// ===== WISHLIST QUERIES =====

export async function getWishlistByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(wishlist).where(eq(wishlist.userId, userId)).orderBy(desc(wishlist.createdAt));
}

export async function addToWishlist(userId: number, fragranceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Check if already exists
  const existing = await db.select().from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.fragranceId, fragranceId)))
    .limit(1);
  if (existing.length > 0) return existing[0];
  await db.insert(wishlist).values({ userId, fragranceId });
  return { userId, fragranceId };
}

export async function removeFromWishlist(userId: number, fragranceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(wishlist).where(and(eq(wishlist.userId, userId), eq(wishlist.fragranceId, fragranceId)));
}

export async function isInWishlist(userId: number, fragranceId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select().from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.fragranceId, fragranceId)))
    .limit(1);
  return result.length > 0;
}
