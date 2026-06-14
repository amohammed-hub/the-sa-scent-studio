import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the db module
vi.mock("./db", () => ({
  getAllFragrances: vi.fn().mockResolvedValue([
    { id: 1, name: "Aventus", brand: "Creed", gender: "men", price5ml: "25.00", price10ml: "45.00", price30ml: "120.00", featured: 1, inStock: 1, topNotes: "Pineapple, Bergamot", middleNotes: "Birch, Jasmine", baseNotes: "Musk, Oakmoss", category: "Niche", description: "A legendary fragrance", imageUrl: null, createdAt: new Date(), updatedAt: new Date() },
    { id: 2, name: "Sauvage", brand: "Dior", gender: "men", price5ml: "15.00", price10ml: "28.00", price30ml: "75.00", featured: 0, inStock: 1, topNotes: "Pepper, Bergamot", middleNotes: "Lavender, Geranium", baseNotes: "Ambroxan, Cedar", category: "Designer", description: "Fresh and bold", imageUrl: null, createdAt: new Date(), updatedAt: new Date() },
  ]),
  getFeaturedFragrances: vi.fn().mockResolvedValue([
    { id: 1, name: "Aventus", brand: "Creed", gender: "men", price5ml: "25.00", price10ml: "45.00", price30ml: "120.00", featured: 1, inStock: 1, topNotes: "Pineapple, Bergamot", middleNotes: "Birch, Jasmine", baseNotes: "Musk, Oakmoss", category: "Niche", description: "A legendary fragrance", imageUrl: null, createdAt: new Date(), updatedAt: new Date() },
  ]),
  getFragranceById: vi.fn().mockImplementation(async (id: number) => {
    if (id === 1) return { id: 1, name: "Aventus", brand: "Creed", gender: "men", price5ml: "25.00", price10ml: "45.00", price30ml: "120.00", featured: 1, inStock: 1, topNotes: "Pineapple, Bergamot", middleNotes: "Birch, Jasmine", baseNotes: "Musk, Oakmoss", category: "Niche", description: "A legendary fragrance", imageUrl: null, createdAt: new Date(), updatedAt: new Date() };
    return undefined;
  }),
  createFragrance: vi.fn().mockResolvedValue([{ insertId: 3 }]),
  updateFragrance: vi.fn().mockResolvedValue(undefined),
  deleteFragrance: vi.fn().mockResolvedValue(undefined),
  createOrder: vi.fn().mockResolvedValue([{ insertId: 1 }]),
  createOrderItems: vi.fn().mockResolvedValue(undefined),
  getOrdersByUserId: vi.fn().mockResolvedValue([]),
  getOrderItemsByOrderId: vi.fn().mockResolvedValue([]),
  getAllOrders: vi.fn().mockResolvedValue([]),
  updateOrderStatus: vi.fn().mockResolvedValue(undefined),
  getOrderById: vi.fn().mockResolvedValue({ id: 1, userId: 1 }),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

function createUserContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "user-123",
      email: "user@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-123",
      email: "admin@example.com",
      name: "Admin",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

describe("fragrance.list", () => {
  it("returns all fragrances for public users", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.fragrance.list();
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("Aventus");
  });
});

describe("fragrance.featured", () => {
  it("returns only featured fragrances", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.fragrance.featured();
    expect(result).toHaveLength(1);
    expect(result[0].featured).toBe(1);
  });
});

describe("fragrance.getById", () => {
  it("returns a fragrance by id", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.fragrance.getById({ id: 1 });
    expect(result.name).toBe("Aventus");
    expect(result.topNotes).toBe("Pineapple, Bergamot");
  });

  it("throws NOT_FOUND for invalid id", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.fragrance.getById({ id: 999 })).rejects.toThrow();
  });
});

describe("order.create", () => {
  it("creates an order for authenticated users", async () => {
    const caller = appRouter.createCaller(createUserContext());
    const result = await caller.order.create({
      customerName: "Test User",
      customerEmail: "user@example.com",
      shippingAddress: "123 Test St",
      items: [
        { fragranceId: 1, fragranceName: "Aventus", size: "10ml", quantity: 2, price: 45 },
      ],
    });
    expect(result.orderId).toBe(1);
    expect(result.totalAmount).toBe(90);
  });
});

describe("admin.createFragrance", () => {
  it("allows admin to create fragrance", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.createFragrance({
      name: "New Fragrance",
      brand: "Test Brand",
      price5ml: "20.00",
      price10ml: "35.00",
      price30ml: "90.00",
      gender: "unisex",
    });
    expect(result.success).toBe(true);
  });

  it("denies non-admin users", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.admin.createFragrance({
        name: "New Fragrance",
        brand: "Test Brand",
      })
    ).rejects.toThrow();
  });
});
