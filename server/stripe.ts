import Stripe from "stripe";
import { Router, raw } from "express";
import { ENV } from "./_core/env";
import { notifyOwner } from "./_core/notification";
import { createOrder, createOrderItems, updateOrderPaymentStatus } from "./db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-05-27.dahlia",
});

export function registerStripeRoutes(app: any) {
  const router = Router();

  // Webhook must use raw body for signature verification
  router.post("/webhook", raw({ type: "application/json" }), async (req, res) => {
    const sig = req.headers["stripe-signature"] as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || ""
      );
    } catch (err: any) {
      console.error("[Stripe Webhook] Signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle test events
    if (event.id.startsWith("evt_test_")) {
      console.log("[Webhook] Test event detected, returning verification response");
      return res.json({ verified: true });
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log(`[Stripe] Checkout completed: ${session.id}`);

        // Extract metadata
        const userId = session.metadata?.user_id;
        const orderData = session.metadata?.order_data;

        if (userId && orderData) {
          try {
            const parsedOrder = JSON.parse(orderData);
            // Update order payment status
            if (parsedOrder.orderId) {
              await updateOrderPaymentStatus(parsedOrder.orderId, "paid", session.payment_intent as string);
            }

            // Notify owner
            await notifyOwner({
              title: `Payment Received - Order #${parsedOrder.orderId}`,
              content: `Payment of $${(session.amount_total! / 100).toFixed(2)} received from ${session.customer_details?.name || "Customer"}`,
            });
          } catch (e) {
            console.error("[Stripe Webhook] Error processing checkout:", e);
          }
        }
        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`[Stripe] Payment succeeded: ${paymentIntent.id}`);
        break;
      }

      default:
        console.log(`[Stripe] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  });

  // Create checkout session
  router.post("/create-checkout-session", async (req, res) => {
    try {
      const { items, orderId, customerEmail, customerName, userId, origin } = req.body;

      if (!items || !items.length || !orderId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item: any) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: `${item.fragranceName} (${item.size})`,
            description: `Authentic perfume decant - ${item.size}`,
          },
          unit_amount: Math.round(item.price * 100), // Convert to cents
        },
        quantity: item.quantity,
      }));

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        success_url: `${origin}/order-confirmation/${orderId}?payment=success`,
        cancel_url: `${origin}/cart?payment=cancelled`,
        customer_email: customerEmail,
        allow_promotion_codes: true,
        client_reference_id: userId?.toString(),
        metadata: {
          user_id: userId?.toString() || "",
          customer_email: customerEmail || "",
          customer_name: customerName || "",
          order_data: JSON.stringify({ orderId }),
        },
      });

      res.json({ url: session.url });
    } catch (err: any) {
      console.error("[Stripe] Error creating checkout session:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Register routes BEFORE json middleware for webhook
  app.use("/api/stripe", router);
}
