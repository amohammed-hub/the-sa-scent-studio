import { notifyOwner } from "./_core/notification";

// Email notification templates for order lifecycle
// In production, integrate with an email service (SendGrid, Mailgun, etc.)
// For now, we use the built-in notification system to notify the owner
// and log customer emails for future integration

export interface OrderEmailData {
  orderId: number;
  customerName: string;
  customerEmail: string;
  items: Array<{
    fragranceName: string;
    size: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  shippingAddress?: string;
  shippingCity?: string;
  shippingCountry?: string;
}

export async function sendOrderConfirmationEmail(data: OrderEmailData): Promise<void> {
  const itemsList = data.items
    .map((item) => `• ${item.fragranceName} (${item.size}) x${item.quantity} — $${item.price.toFixed(2)}`)
    .join("\n");

  const emailContent = `
Order Confirmation - #${data.orderId}

Dear ${data.customerName},

Thank you for your order from The SA Scent Studio!

Order Details:
${itemsList}

Total: $${data.totalAmount.toFixed(2)}

${data.shippingAddress ? `Shipping to: ${data.shippingAddress}, ${data.shippingCity}, ${data.shippingCountry}` : ""}

We'll notify you when your order ships.

— The SA Scent Studio Team
  `.trim();

  // Log the email for future integration
  console.log(`[Email] Order confirmation sent to ${data.customerEmail}`);
  console.log(`[Email] Content:\n${emailContent}`);

  // Notify the owner about the new order
  await notifyOwner({
    title: `New Order #${data.orderId} from ${data.customerName}`,
    content: `Customer: ${data.customerName} (${data.customerEmail})\n\nItems:\n${itemsList}\n\nTotal: $${data.totalAmount.toFixed(2)}\n\n${data.shippingAddress ? `Ship to: ${data.shippingAddress}, ${data.shippingCity}, ${data.shippingCountry}` : "Pickup/COD"}`,
  });
}

export async function sendOrderStatusUpdateEmail(
  orderId: number,
  customerEmail: string,
  customerName: string,
  newStatus: string
): Promise<void> {
  const statusMessages: Record<string, string> = {
    confirmed: "Your order has been confirmed and is being prepared.",
    shipped: "Great news! Your order has been shipped and is on its way to you.",
    delivered: "Your order has been delivered. We hope you enjoy your fragrances!",
    cancelled: "Your order has been cancelled. If you have questions, please contact us via WhatsApp.",
  };

  const message = statusMessages[newStatus] || `Your order status has been updated to: ${newStatus}`;

  const emailContent = `
Order Update - #${orderId}

Dear ${customerName},

${message}

${newStatus === "shipped" ? "You can track your order status in your account.\n" : ""}
Thank you for choosing The SA Scent Studio!

— The SA Scent Studio Team
  `.trim();

  console.log(`[Email] Status update (${newStatus}) sent to ${customerEmail}`);
  console.log(`[Email] Content:\n${emailContent}`);

  // Notify owner about status change
  await notifyOwner({
    title: `Order #${orderId} - Status: ${newStatus.toUpperCase()}`,
    content: `Order #${orderId} for ${customerName} (${customerEmail}) has been updated to: ${newStatus}`,
  });
}
