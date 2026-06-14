import Navbar from "@/components/Navbar";
import { useCart } from "@/contexts/CartContext";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

export default function Cart() {
  const { items, removeItem, updateQuantity, totalAmount, totalItems } = useCart();
  const { formatPrice } = useCurrency();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container text-center">
          <ShoppingBag className="w-16 h-16 text-primary/30 mx-auto mb-4" />
          <h1 className="font-serif text-3xl mb-4">Your Cart is Empty</h1>
          <p className="text-muted-foreground mb-8">Discover our collection of luxury fragrance decants.</p>
          <Link href="/catalog">
            <Button className="gold-bg-gradient text-primary-foreground px-8 py-6 uppercase tracking-wider text-sm">
              Browse Collection
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-4xl">
          <h1 className="font-serif text-3xl md:text-4xl gold-gradient mb-8">Shopping Cart</h1>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.fragranceId}-${item.size}`}
                  className="glass-card rounded-lg p-4 flex items-center gap-4"
                >
                  <div className="w-16 h-16 rounded bg-secondary flex items-center justify-center flex-shrink-0">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.fragranceName} className="w-full h-full object-cover rounded" />
                    ) : (
                      <ShoppingBag className="w-6 h-6 text-primary/40" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-primary uppercase tracking-wider">{item.brand}</p>
                    <p className="font-serif text-foreground truncate">{item.fragranceName}</p>
                    <p className="text-sm text-muted-foreground">{item.size} — {formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.fragranceId, item.size, item.quantity - 1)}
                      className="w-7 h-7 rounded border border-border flex items-center justify-center hover:border-primary transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.fragranceId, item.size, item.quantity + 1)}
                      className="w-7 h-7 rounded border border-border flex items-center justify-center hover:border-primary transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-foreground font-medium">{formatPrice(item.price * item.quantity)}</p>
                    <button
                      onClick={() => removeItem(item.fragranceId, item.size)}
                      className="text-destructive/60 hover:text-destructive transition-colors mt-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="glass-card rounded-lg p-6 h-fit sticky top-24">
              <h3 className="font-serif text-xl mb-4">Order Summary</h3>
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Items ({totalItems})</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              <div className="border-t border-border pt-4 mb-6">
                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(totalAmount)}</span>
                </div>
              </div>
              <Link href="/checkout">
                <Button className="w-full gold-bg-gradient text-primary-foreground py-6 uppercase tracking-wider text-sm hover:opacity-90 transition-opacity">
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
