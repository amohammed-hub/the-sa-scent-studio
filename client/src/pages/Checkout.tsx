import Navbar from "@/components/Navbar";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation, Link } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { Loader2, CreditCard, Banknote } from "lucide-react";

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "cod">("stripe");
  const [isProcessing, setIsProcessing] = useState(false);

  const createOrder = trpc.order.create.useMutation({
    onSuccess: async (data) => {
      if (paymentMethod === "stripe") {
        // Create Stripe checkout session
        setIsProcessing(true);
        try {
          const response = await fetch("/api/stripe/create-checkout-session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: items.map((item) => ({
                fragranceName: item.fragranceName,
                size: item.size,
                quantity: item.quantity,
                price: item.price,
              })),
              orderId: data.orderId,
              customerEmail: email,
              customerName: name,
              userId: user?.id,
              origin: window.location.origin,
            }),
          });

          const { url } = await response.json();
          if (url) {
            clearCart();
            toast.info("Redirecting to payment page...");
            window.open(url, "_blank");
            navigate(`/order-confirmation/${data.orderId}`);
          } else {
            toast.error("Failed to create payment session");
          }
        } catch (err) {
          toast.error("Payment processing error. Please try again.");
        } finally {
          setIsProcessing(false);
        }
      } else {
        // Cash on delivery
        clearCart();
        navigate(`/order-confirmation/${data.orderId}`);
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to place order");
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container text-center max-w-md">
          <h1 className="font-serif text-3xl mb-4">Sign In Required</h1>
          <p className="text-muted-foreground mb-8">Please sign in to complete your purchase.</p>
          <a href={getLoginUrl()}>
            <Button className="gold-bg-gradient text-primary-foreground px-8 py-6 uppercase tracking-wider text-sm">
              Sign In to Continue
            </Button>
          </a>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container text-center">
          <h1 className="font-serif text-3xl mb-4">Your cart is empty</h1>
          <Link href="/catalog">
            <Button className="gold-bg-gradient text-primary-foreground px-8 py-6 uppercase tracking-wider text-sm">
              Browse Collection
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    createOrder.mutate({
      customerName: name,
      customerEmail: email || undefined,
      customerPhone: phone || undefined,
      shippingAddress: address,
      notes: notes || undefined,
      items: items.map((item) => ({
        fragranceId: item.fragranceId,
        fragranceName: item.fragranceName,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
      })),
    });
  };

  const isPending = createOrder.isPending || isProcessing;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-4xl">
          <h1 className="font-serif text-3xl md:text-4xl gold-gradient mb-8">Checkout</h1>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
              <div className="glass-card rounded-lg p-6 space-y-4">
                <h3 className="font-serif text-xl mb-2">Shipping Details</h3>

                <div>
                  <Label className="text-muted-foreground text-sm">Full Name *</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="bg-secondary border-border mt-1"
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <Label className="text-muted-foreground text-sm">Email</Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-secondary border-border mt-1"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <Label className="text-muted-foreground text-sm">Phone</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-secondary border-border mt-1"
                    placeholder="+1 234 567 890"
                  />
                </div>

                <div>
                  <Label className="text-muted-foreground text-sm">Shipping Address *</Label>
                  <Textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="bg-secondary border-border mt-1"
                    placeholder="Full shipping address"
                    rows={3}
                  />
                </div>

                <div>
                  <Label className="text-muted-foreground text-sm">Order Notes (optional)</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-secondary border-border mt-1"
                    placeholder="Any special instructions..."
                    rows={2}
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="glass-card rounded-lg p-6 space-y-4">
                <h3 className="font-serif text-xl mb-2">Payment Method</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("stripe")}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 flex items-center gap-3 ${
                      paymentMethod === "stripe"
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <CreditCard className={`w-5 h-5 ${paymentMethod === "stripe" ? "text-primary" : "text-muted-foreground"}`} />
                    <div className="text-left">
                      <p className={`text-sm font-medium ${paymentMethod === "stripe" ? "text-primary" : "text-foreground"}`}>
                        Pay Online
                      </p>
                      <p className="text-xs text-muted-foreground">Credit/Debit Card</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 flex items-center gap-3 ${
                      paymentMethod === "cod"
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <Banknote className={`w-5 h-5 ${paymentMethod === "cod" ? "text-primary" : "text-muted-foreground"}`} />
                    <div className="text-left">
                      <p className={`text-sm font-medium ${paymentMethod === "cod" ? "text-primary" : "text-foreground"}`}>
                        Cash on Delivery
                      </p>
                      <p className="text-xs text-muted-foreground">Pay when you receive</p>
                    </div>
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full gold-bg-gradient text-primary-foreground py-6 uppercase tracking-wider text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {paymentMethod === "stripe" ? "Processing Payment..." : "Placing Order..."}
                  </>
                ) : paymentMethod === "stripe" ? (
                  `Pay Now — $${totalAmount.toFixed(2)}`
                ) : (
                  `Place Order — $${totalAmount.toFixed(2)}`
                )}
              </Button>
            </form>

            {/* Summary */}
            <div className="glass-card rounded-lg p-6 h-fit sticky top-24">
              <h3 className="font-serif text-xl mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={`${item.fragranceId}-${item.size}`} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.fragranceName} ({item.size}) x{item.quantity}
                    </span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span className="text-primary">${totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
