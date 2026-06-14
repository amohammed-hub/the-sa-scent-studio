import Navbar from "@/components/Navbar";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation, Link } from "wouter";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { Loader2, CreditCard, Banknote, Truck, MapPin, ShieldCheck, Package, Tag, Check, ChevronRight } from "lucide-react";
import { countries, getShippingCost, getEstimatedDelivery } from "@/lib/countries";
import { useCurrency } from "@/contexts/CurrencyContext";

type CheckoutStep = "shipping" | "payment" | "review";

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { formatPrice } = useCurrency();
  const [, navigate] = useLocation();

  // Step management
  const [currentStep, setCurrentStep] = useState<CheckoutStep>("shipping");

  // Shipping details
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [notes, setNotes] = useState("");

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "cod">("stripe");
  const [isProcessing, setIsProcessing] = useState(false);

  // Promo code
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [discount, setDiscount] = useState(0);

  // Guest checkout
  const [isGuest, setIsGuest] = useState(!isAuthenticated);

  // Computed values
  const shippingCost = useMemo(() => {
    if (!country) return 0;
    return getShippingCost(country);
  }, [country]);

  const estimatedDelivery = useMemo(() => {
    if (!country) return "";
    return getEstimatedDelivery(country);
  }, [country]);

  const subtotal = totalAmount;
  const discountAmount = promoApplied ? (subtotal * discount) / 100 : 0;
  const finalTotal = subtotal - discountAmount + shippingCost;

  const fullAddress = [addressLine1, addressLine2, city, state, postalCode, countries.find(c => c.code === country)?.name].filter(Boolean).join(", ");

  const createOrder = trpc.order.create.useMutation({
    onSuccess: async (data) => {
      if (paymentMethod === "stripe") {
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
              shippingCost,
            }),
          });

          const { url } = await response.json();
          if (url) {
            clearCart();
            toast.info("Redirecting to secure payment page...");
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
        clearCart();
        navigate(`/order-confirmation/${data.orderId}`);
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to place order");
    },
  });

  const validatePromo = trpc.promo.validate.useMutation({
    onSuccess: (data) => {
      setDiscount(data.discount);
      setPromoApplied(true);
      toast.success(`Promo code applied! ${data.discount}% discount`);
    },
    onError: (error) => {
      toast.error(error.message || "Invalid promo code");
    },
  });

  const handleApplyPromo = () => {
    if (!promoCode.trim()) return;
    validatePromo.mutate({ code: promoCode });
  };

  const handleRemovePromo = () => {
    setPromoCode("");
    setPromoApplied(false);
    setDiscount(0);
  };

  const validateShipping = () => {
    if (!name.trim()) { toast.error("Please enter your full name"); return false; }
    if (!email.trim()) { toast.error("Please enter your email"); return false; }
    if (!phone.trim()) { toast.error("Please enter your phone number"); return false; }
    if (!addressLine1.trim()) { toast.error("Please enter your address"); return false; }
    if (!city.trim()) { toast.error("Please enter your city"); return false; }
    if (!country) { toast.error("Please select your country"); return false; }
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === "shipping") {
      if (!validateShipping()) return;
      setCurrentStep("payment");
    } else if (currentStep === "payment") {
      setCurrentStep("review");
    }
  };

  const handlePlaceOrder = () => {
    if (!isAuthenticated && !isGuest) {
      toast.error("Please sign in or continue as guest");
      return;
    }
    createOrder.mutate({
      customerName: name,
      customerEmail: email || undefined,
      customerPhone: phone || undefined,
      shippingAddress: fullAddress,
      notes: notes || undefined,
      promoCode: promoApplied ? promoCode.trim().toUpperCase() : undefined,
      shippingCost,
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

  // If not authenticated, show guest checkout option
  if (!isAuthenticated && !isGuest) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container max-w-md text-center">
          <div className="glass-card rounded-lg p-8">
            <h1 className="font-serif text-3xl gold-gradient mb-4">Checkout</h1>
            <p className="text-muted-foreground mb-8">Sign in for a faster checkout experience, or continue as a guest.</p>
            
            <div className="space-y-3">
              <a href={getLoginUrl()} className="block">
                <Button className="w-full gold-bg-gradient text-primary-foreground py-6 uppercase tracking-wider text-sm">
                  Sign In / Create Account
                </Button>
              </a>
              <Button
                variant="outline"
                onClick={() => setIsGuest(true)}
                className="w-full py-6 border-border hover:border-primary/50"
              >
                Continue as Guest
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const steps = [
    { id: "shipping" as const, label: "Shipping", icon: Truck },
    { id: "payment" as const, label: "Payment", icon: CreditCard },
    { id: "review" as const, label: "Review", icon: ShieldCheck },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-5xl">
          <h1 className="font-serif text-3xl md:text-4xl gold-gradient mb-6">Checkout</h1>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-10">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = index === currentStepIndex;
              const isCompleted = index < currentStepIndex;
              return (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => {
                      if (isCompleted) setCurrentStep(step.id);
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? "bg-primary/20 text-primary border border-primary/40"
                        : isCompleted
                        ? "bg-primary/10 text-primary cursor-pointer hover:bg-primary/20"
                        : "text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <StepIcon className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium hidden sm:inline">{step.label}</span>
                  </button>
                  {index < steps.length - 1 && (
                    <ChevronRight className={`w-4 h-4 mx-2 ${index < currentStepIndex ? "text-primary" : "text-muted-foreground/40"}`} />
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Step 1: Shipping */}
              {currentStep === "shipping" && (
                <div className="glass-card rounded-lg p-6 md:p-8 space-y-5 animate-in fade-in duration-300">
                  <div className="flex items-center gap-3 mb-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    <h3 className="font-serif text-xl">Shipping Address</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-sm">Full Name *</Label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="bg-secondary border-border mt-1"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Email *</Label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="bg-secondary border-border mt-1"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-sm">Phone Number *</Label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="bg-secondary border-border mt-1"
                      placeholder="+971 50 123 4567"
                    />
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-sm">Country *</Label>
                    <Select value={country} onValueChange={setCountry}>
                      <SelectTrigger className="bg-secondary border-border mt-1">
                        <SelectValue placeholder="Select your country" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {countries.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-sm">Address Line 1 *</Label>
                    <Input
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="bg-secondary border-border mt-1"
                      placeholder="Street address, apartment, suite"
                    />
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-sm">Address Line 2</Label>
                    <Input
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      className="bg-secondary border-border mt-1"
                      placeholder="Building, floor, landmark (optional)"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-sm">City *</Label>
                      <Input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="bg-secondary border-border mt-1"
                        placeholder="Dubai"
                      />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">State / Province</Label>
                      <Input
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="bg-secondary border-border mt-1"
                        placeholder="Optional"
                      />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">Postal Code</Label>
                      <Input
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="bg-secondary border-border mt-1"
                        placeholder="00000"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-sm">Order Notes (optional)</Label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="bg-secondary border-border mt-1"
                      placeholder="Special delivery instructions, gift message, etc."
                      rows={2}
                    />
                  </div>

                  {/* Estimated Delivery */}
                  {country && (
                    <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 flex items-center gap-3">
                      <Package className="w-5 h-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Estimated Delivery: {estimatedDelivery} business days</p>
                        <p className="text-xs text-muted-foreground">
                          Shipping to {countries.find(c => c.code === country)?.name} — {formatPrice(shippingCost)}
                        </p>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={handleNextStep}
                    className="w-full gold-bg-gradient text-primary-foreground py-6 uppercase tracking-wider text-sm hover:opacity-90 transition-opacity"
                  >
                    Continue to Payment <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}

              {/* Step 2: Payment */}
              {currentStep === "payment" && (
                <div className="glass-card rounded-lg p-6 md:p-8 space-y-5 animate-in fade-in duration-300">
                  <div className="flex items-center gap-3 mb-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    <h3 className="font-serif text-xl">Payment Method</h3>
                  </div>

                  {/* Payment Options */}
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("stripe")}
                      className={`w-full p-5 rounded-lg border-2 transition-all duration-200 flex items-center gap-4 ${
                        paymentMethod === "stripe"
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <CreditCard className={`w-6 h-6 ${paymentMethod === "stripe" ? "text-primary" : "text-muted-foreground"}`} />
                      <div className="text-left flex-1">
                        <p className={`font-medium ${paymentMethod === "stripe" ? "text-primary" : "text-foreground"}`}>
                          Pay Online (Secure)
                        </p>
                        <p className="text-xs text-muted-foreground">Credit Card, Debit Card, Apple Pay, Google Pay</p>
                      </div>
                      {/* Payment method icons */}
                      <div className="flex items-center gap-1.5">
                        <div className="w-8 h-5 bg-[#1A1F71] rounded flex items-center justify-center">
                          <span className="text-white text-[8px] font-bold italic">VISA</span>
                        </div>
                        <div className="w-8 h-5 bg-[#EB001B] rounded flex items-center justify-center relative overflow-hidden">
                          <div className="absolute left-1 w-3 h-3 rounded-full bg-[#EB001B]" />
                          <div className="absolute right-1 w-3 h-3 rounded-full bg-[#F79E1B] opacity-80" />
                        </div>
                        <div className="w-8 h-5 bg-black rounded flex items-center justify-center">
                          <span className="text-white text-[7px] font-medium">Pay</span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`w-full p-5 rounded-lg border-2 transition-all duration-200 flex items-center gap-4 ${
                        paymentMethod === "cod"
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <Banknote className={`w-6 h-6 ${paymentMethod === "cod" ? "text-primary" : "text-muted-foreground"}`} />
                      <div className="text-left flex-1">
                        <p className={`font-medium ${paymentMethod === "cod" ? "text-primary" : "text-foreground"}`}>
                          Cash on Delivery
                        </p>
                        <p className="text-xs text-muted-foreground">Pay when your order arrives</p>
                      </div>
                    </button>
                  </div>

                  {/* Promo Code */}
                  <div className="pt-4 border-t border-border/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Tag className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">Promo Code</span>
                    </div>
                    {promoApplied ? (
                      <div className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-500" />
                          <span className="text-sm font-medium text-primary">{promoCode.toUpperCase()}</span>
                          <span className="text-xs text-muted-foreground">({discount}% off)</span>
                        </div>
                        <Button variant="ghost" size="sm" onClick={handleRemovePromo} className="text-xs text-muted-foreground hover:text-destructive">
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="bg-secondary border-border"
                          placeholder="Enter promo code"
                        />
                        <Button
                          variant="outline"
                          onClick={handleApplyPromo}
                          disabled={!promoCode.trim()}
                          className="border-primary/50 text-primary hover:bg-primary/10"
                        >
                          Apply
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Security badges */}
                  <div className="flex items-center justify-center gap-6 pt-4 text-muted-foreground/60">
                    <div className="flex items-center gap-1 text-xs">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>SSL Encrypted</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      <span>Secure Payment</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep("shipping")}
                      className="flex-1 py-6 border-border"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handleNextStep}
                      className="flex-1 gold-bg-gradient text-primary-foreground py-6 uppercase tracking-wider text-sm hover:opacity-90 transition-opacity"
                    >
                      Review Order <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 3: Review */}
              {currentStep === "review" && (
                <div className="glass-card rounded-lg p-6 md:p-8 space-y-5 animate-in fade-in duration-300">
                  <div className="flex items-center gap-3 mb-2">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <h3 className="font-serif text-xl">Review Your Order</h3>
                  </div>

                  {/* Shipping Summary */}
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" /> Shipping To
                      </span>
                      <button onClick={() => setCurrentStep("shipping")} className="text-xs text-primary hover:underline">
                        Edit
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">{name}</p>
                    <p className="text-sm text-muted-foreground">{fullAddress}</p>
                    <p className="text-sm text-muted-foreground">{phone} | {email}</p>
                  </div>

                  {/* Payment Summary */}
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-primary" /> Payment
                      </span>
                      <button onClick={() => setCurrentStep("payment")} className="text-xs text-primary hover:underline">
                        Edit
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {paymentMethod === "stripe" ? "Online Payment (Card / Apple Pay / Google Pay)" : "Cash on Delivery"}
                    </p>
                  </div>

                  {/* Items */}
                  <div className="space-y-3">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <Package className="w-4 h-4 text-primary" /> Items ({items.length})
                    </span>
                    {items.map((item) => (
                      <div key={`${item.fragranceId}-${item.size}`} className="flex justify-between items-center text-sm py-2 border-b border-border/30 last:border-0">
                        <div>
                          <p className="font-medium">{item.fragranceName}</p>
                          <p className="text-xs text-muted-foreground">{item.size} x {item.quantity}</p>
                        </div>
                        <span className="text-primary">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {notes && (
                    <div className="bg-secondary/50 rounded-lg p-4">
                      <span className="text-sm font-medium">Order Notes:</span>
                      <p className="text-sm text-muted-foreground mt-1">{notes}</p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep("payment")}
                      className="flex-1 py-6 border-border"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handlePlaceOrder}
                      disabled={isPending}
                      className="flex-1 gold-bg-gradient text-primary-foreground py-6 uppercase tracking-wider text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          {paymentMethod === "stripe" ? "Processing..." : "Placing Order..."}
                        </>
                      ) : paymentMethod === "stripe" ? (
                        `Pay Now — ${formatPrice(finalTotal)}`
                      ) : (
                        `Place Order — ${formatPrice(finalTotal)}`
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="glass-card rounded-lg p-6 h-fit sticky top-24">
              <h3 className="font-serif text-xl mb-4">Order Summary</h3>
              
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={`${item.fragranceId}-${item.size}`} className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate mr-2">
                      {item.fragranceName} ({item.size}) x{item.quantity}
                    </span>
                    <span className="flex-shrink-0">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                {promoApplied && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span>Discount ({discount}%)</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{country ? formatPrice(shippingCost) : "Select country"}</span>
                </div>

                {estimatedDelivery && (
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Est. Delivery</span>
                    <span>{estimatedDelivery} days</span>
                  </div>
                )}
              </div>

              <div className="border-t border-border pt-4 mt-4">
                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {/* Trust signals */}
              <div className="mt-6 pt-4 border-t border-border/50 space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>100% Authentic Fragrances</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                  <Truck className="w-3.5 h-3.5" />
                  <span>Worldwide Shipping</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                  <Package className="w-3.5 h-3.5" />
                  <span>Secure Packaging</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
