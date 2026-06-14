import Navbar from "@/components/Navbar";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { useCurrency } from "@/contexts/CurrencyContext";

function statusColor(status: string) {
  switch (status) {
    case "pending": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    case "confirmed": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "shipped": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
    case "delivered": return "bg-green-500/20 text-green-400 border-green-500/30";
    case "cancelled": return "bg-red-500/20 text-red-400 border-red-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

function OrderCard({ order }: { order: any }) {
  const { formatPrice } = useCurrency();
  const [expanded, setExpanded] = useState(false);
  const { data: items } = trpc.order.getOrderItems.useQuery(
    { orderId: order.id },
    { enabled: expanded }
  );

  return (
    <div className="glass-card rounded-lg overflow-hidden">
      <div
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-secondary/30 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <Package className="w-5 h-5 text-primary" />
          <div>
            <p className="font-medium">Order #{order.id}</p>
            <p className="text-sm text-muted-foreground">
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {order.paymentStatus === "paid" && (
            <span className="text-xs px-2 py-1 rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
              paid
            </span>
          )}
          <span className={`text-xs px-2 py-1 rounded-full border ${statusColor(order.status)}`}>
            {order.status}
          </span>
          <span className="text-primary font-medium">{formatPrice(Number(order.totalAmount))}</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border p-5">
          {items ? (
            <div className="space-y-2">
              {items.map((item: any) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {item.fragranceName} ({item.size}) x{item.quantity}
                  </span>
                  <span>{formatPrice(parseFloat(item.price) * item.quantity)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Loading items...</p>
          )}
          <div className="mt-3 pt-3 border-t border-border/50 text-sm text-muted-foreground">
            <p>Shipping: {order.shippingAddress}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyOrders() {
  const { isAuthenticated, loading } = useAuth();
  const { data: orders, isLoading } = trpc.order.myOrders.useQuery(undefined, { enabled: isAuthenticated });

  if (!loading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container text-center">
          <h1 className="font-serif text-3xl mb-4">Sign In Required</h1>
          <p className="text-muted-foreground mb-8">Please sign in to view your orders.</p>
          <a href={getLoginUrl()}>
            <Button className="gold-bg-gradient text-primary-foreground px-8 py-6 uppercase tracking-wider text-sm">
              Sign In
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-3xl">
          <h1 className="font-serif text-3xl md:text-4xl gold-gradient mb-8">My Orders</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-lg p-5 animate-pulse">
                  <div className="h-5 bg-muted rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : orders && orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-primary/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No orders yet.</p>
              <Link href="/catalog">
                <Button className="mt-4 gold-bg-gradient text-primary-foreground px-6 py-5 uppercase tracking-wider text-sm">
                  Start Shopping
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
