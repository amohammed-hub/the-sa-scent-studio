import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  getAllFragrances,
  getFeaturedFragrances,
  getFragranceById,
  createFragrance,
  updateFragrance,
  deleteFragrance,
  createOrder,
  createOrderItems,
  getOrdersByUserId,
  getOrderItemsByOrderId,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
  getWishlistByUserId,
  addToWishlist,
  removeFromWishlist,
  isInWishlist,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { sendOrderConfirmationEmail, sendOrderStatusUpdateEmail } from "./emailNotifications";
import { storagePut } from "./storage";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Fragrance routes
  fragrance: router({
    list: publicProcedure.query(async () => {
      return getAllFragrances();
    }),
    featured: publicProcedure.query(async () => {
      return getFeaturedFragrances();
    }),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const fragrance = await getFragranceById(input.id);
      if (!fragrance) throw new TRPCError({ code: "NOT_FOUND", message: "Fragrance not found" });
      return fragrance;
    }),
  }),

  // Promo code validation
  promo: router({
    validate: publicProcedure
      .input(z.object({ code: z.string() }))
      .mutation(({ input }) => {
        const code = input.code.trim().toUpperCase();
        const validCodes: Record<string, { discount: number; description: string }> = {
          WELCOME10: { discount: 10, description: "10% off your first order" },
          FIRST20: { discount: 20, description: "20% off - new customer special" },
          SCENT15: { discount: 15, description: "15% off entire order" },
        };
        const promo = validCodes[code];
        if (!promo) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid promo code" });
        }
        return { code, discount: promo.discount, description: promo.description };
      }),
  }),

  // Order routes
  order: router({
    create: publicProcedure
      .input(
        z.object({
          customerName: z.string().min(1),
          customerEmail: z.string().email().optional(),
          customerPhone: z.string().optional(),
          shippingAddress: z.string().min(1),
          notes: z.string().optional(),
          promoCode: z.string().optional(),
          shippingCost: z.number().optional(),
          items: z.array(
            z.object({
              fragranceId: z.number(),
              fragranceName: z.string(),
              size: z.string(),
              quantity: z.number().min(1),
              price: z.number(),
            })
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const subtotal = input.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

        // Validate promo code server-side
        let discountPercent = 0;
        if (input.promoCode) {
          const code = input.promoCode.trim().toUpperCase();
          const validCodes: Record<string, number> = { WELCOME10: 10, FIRST20: 20, SCENT15: 15 };
          discountPercent = validCodes[code] || 0;
        }
        const discountAmount = (subtotal * discountPercent) / 100;
        const shippingCost = input.shippingCost || 0;
        const totalAmount = subtotal - discountAmount + shippingCost;

        const userId = ctx.user?.id || null;

        const result = await createOrder({
          userId,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          totalAmount: totalAmount.toFixed(2),
          notes: input.notes,
        });

        const orderId = (result as any)[0].insertId;

        await createOrderItems(
          input.items.map((item) => ({
            orderId,
            fragranceId: item.fragranceId,
            fragranceName: item.fragranceName,
            size: item.size,
            quantity: item.quantity,
            price: item.price.toFixed(2),
          }))
        );

        // Send order confirmation email and notify owner
        try {
          await sendOrderConfirmationEmail({
            orderId,
            customerName: input.customerName,
            customerEmail: input.customerEmail || "",
            items: input.items,
            totalAmount,
            shippingAddress: input.shippingAddress || "",
          });
        } catch (e) {
          console.error("Failed to send order confirmation:", e);
        }

        return { orderId, totalAmount };
      }),

    myOrders: protectedProcedure.query(async ({ ctx }) => {
      return getOrdersByUserId(ctx.user.id);
    }),

    getOrderItems: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ ctx, input }) => {
        // Verify user owns this order or is admin
        const order = await getOrderById(input.orderId);
        if (!order) throw new TRPCError({ code: "NOT_FOUND" });
        if (order.userId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return getOrderItemsByOrderId(input.orderId);
      }),
  }),

  // Wishlist routes
  wishlist: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const items = await getWishlistByUserId(ctx.user.id);
      return items;
    }),
    toggle: protectedProcedure
      .input(z.object({ fragranceId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const exists = await isInWishlist(ctx.user.id, input.fragranceId);
        if (exists) {
          await removeFromWishlist(ctx.user.id, input.fragranceId);
          return { added: false };
        } else {
          await addToWishlist(ctx.user.id, input.fragranceId);
          return { added: true };
        }
      }),
    check: protectedProcedure
      .input(z.object({ fragranceId: z.number() }))
      .query(async ({ ctx, input }) => {
        const exists = await isInWishlist(ctx.user.id, input.fragranceId);
        return { inWishlist: exists };
      }),
  }),

  // Admin routes
  admin: router({
    // Fragrance management
    createFragrance: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          brand: z.string().min(1),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
          topNotes: z.string().optional(),
          middleNotes: z.string().optional(),
          baseNotes: z.string().optional(),
          category: z.string().optional(),
          gender: z.enum(["men", "women", "unisex"]).optional(),
          price5ml: z.string().optional(),
          price10ml: z.string().optional(),
          price30ml: z.string().optional(),
          featured: z.number().optional(),
          inStock: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createFragrance(input);
        return { success: true };
      }),

    updateFragrance: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          brand: z.string().min(1).optional(),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
          topNotes: z.string().optional(),
          middleNotes: z.string().optional(),
          baseNotes: z.string().optional(),
          category: z.string().optional(),
          gender: z.enum(["men", "women", "unisex"]).optional(),
          price5ml: z.string().optional(),
          price10ml: z.string().optional(),
          price30ml: z.string().optional(),
          featured: z.number().optional(),
          inStock: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateFragrance(id, data);
        return { success: true };
      }),

    deleteFragrance: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteFragrance(input.id);
        return { success: true };
      }),

    uploadImage: adminProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        contentType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.fileData, "base64");
        const key = `fragrances/${Date.now()}-${input.fileName}`;
        const { url } = await storagePut(key, buffer, input.contentType);
        return { url };
      }),

    // Order management
    getAllOrders: adminProcedure.query(async () => {
      return getAllOrders();
    }),

    updateOrderStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]),
        })
      )
      .mutation(async ({ input }) => {
        await updateOrderStatus(input.id, input.status);
        // Send email notification about status change
        const order = await getOrderById(input.id);
        if (order?.customerEmail) {
          try {
            await sendOrderStatusUpdateEmail(
              input.id,
              order.customerEmail,
              order.customerName || "Customer",
              input.status
            );
          } catch (e) {
            console.error("Failed to send status update email:", e);
          }
        }
        return { success: true };
      }),

    getOrderItems: adminProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ input }) => {
        return getOrderItemsByOrderId(input.orderId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
