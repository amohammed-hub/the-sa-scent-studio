import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ArrowLeft, Sparkles, Check, Heart } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0");
  const { data: fragrance, isLoading } = trpc.fragrance.getById.useQuery({ id }, { enabled: id > 0 });
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();
  const { isAuthenticated } = useAuth();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [, navigate] = useLocation();

  const { data: wishlistStatus } = trpc.wishlist.check.useQuery(
    { fragranceId: id },
    { enabled: isAuthenticated && id > 0 }
  );
  const utils = trpc.useUtils();
  const toggleWishlist = trpc.wishlist.toggle.useMutation({
    onSuccess: (data) => {
      toast.success(data.added ? "Added to wishlist" : "Removed from wishlist");
      utils.wishlist.check.invalidate({ fragranceId: id });
      utils.wishlist.list.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container">
          <div className="animate-pulse max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12">
              <div className="aspect-square bg-muted rounded-lg" />
              <div className="space-y-4">
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-8 bg-muted rounded w-3/4" />
                <div className="h-20 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!fragrance) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="pt-24 pb-20 container text-center">
          <p className="text-muted-foreground">Fragrance not found.</p>
        </div>
      </div>
    );
  }

  const sizes = [
    { label: "5ml", price: fragrance.price5ml },
    { label: "10ml", price: fragrance.price10ml },
    { label: "30ml", price: fragrance.price30ml },
  ].filter((s) => s.price);

  const selectedPrice = sizes.find((s) => s.label === selectedSize)?.price;

  const handleAddToCart = () => {
    if (!selectedSize || !selectedPrice) {
      toast.error("Please select a size");
      return;
    }
    addItem({
      fragranceId: fragrance.id,
      fragranceName: fragrance.name,
      brand: fragrance.brand,
      size: selectedSize,
      price: parseFloat(selectedPrice),
      quantity: 1,
      imageUrl: fragrance.imageUrl,
    });
    toast.success(`${fragrance.name} (${selectedSize}) added to cart`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-6xl">
          {/* Back button */}
          <Link href="/catalog" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm uppercase tracking-wider">Back to Collection</span>
          </Link>

          <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
            {/* Image */}
            <div className="aspect-square bg-gradient-to-br from-secondary to-background rounded-lg flex items-center justify-center overflow-hidden">
              {fragrance.imageUrl ? (
                <img src={fragrance.imageUrl} alt={fragrance.name} className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <Sparkles className="w-16 h-16 text-primary/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-serif text-lg">{fragrance.brand}</p>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-primary uppercase tracking-[0.2em] text-sm mb-2">{fragrance.brand}</p>
                  <h1 className="font-serif text-3xl md:text-4xl text-foreground mb-2">{fragrance.name}</h1>
                </div>
                {isAuthenticated && (
                  <button
                    onClick={() => toggleWishlist.mutate({ fragranceId: fragrance.id })}
                    className="p-2 hover:scale-110 transition-transform"
                  >
                    <Heart
                      className={`w-6 h-6 transition-colors ${
                        wishlistStatus?.inWishlist ? "fill-red-500 text-red-500" : "text-muted-foreground hover:text-red-400"
                      }`}
                    />
                  </button>
                )}
              </div>
              <p className="text-muted-foreground text-sm capitalize mb-6">{fragrance.gender}</p>

              {fragrance.description && (
                <p className="text-muted-foreground leading-relaxed mb-8">{fragrance.description}</p>
              )}

              {/* Scent Profile */}
              <div className="mb-8 space-y-4">
                <h3 className="text-sm uppercase tracking-wider text-primary font-medium">Scent Profile</h3>
                <div className="grid gap-3">
                  {fragrance.topNotes && (
                    <div className="glass-card rounded-lg p-4">
                      <p className="text-xs uppercase tracking-wider text-primary/80 mb-1">Top Notes</p>
                      <p className="text-foreground text-sm">{fragrance.topNotes}</p>
                    </div>
                  )}
                  {fragrance.middleNotes && (
                    <div className="glass-card rounded-lg p-4">
                      <p className="text-xs uppercase tracking-wider text-primary/80 mb-1">Middle Notes</p>
                      <p className="text-foreground text-sm">{fragrance.middleNotes}</p>
                    </div>
                  )}
                  {fragrance.baseNotes && (
                    <div className="glass-card rounded-lg p-4">
                      <p className="text-xs uppercase tracking-wider text-primary/80 mb-1">Base Notes</p>
                      <p className="text-foreground text-sm">{fragrance.baseNotes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Size Selector */}
              <div className="mb-8">
                <h3 className="text-sm uppercase tracking-wider text-primary font-medium mb-3">Select Size</h3>
                <div className="flex gap-3">
                  {sizes.map((size) => (
                    <button
                      key={size.label}
                      onClick={() => setSelectedSize(size.label)}
                      className={`flex-1 py-4 px-4 rounded-lg border transition-all duration-200 text-center ${
                        selectedSize === size.label
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-secondary text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      <p className="font-medium text-lg">{size.label}</p>
                      <p className="text-sm mt-1">{formatPrice(Number(size.price))}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Add to Cart */}
              <Button
                onClick={handleAddToCart}
                disabled={!selectedSize}
                className="gold-bg-gradient text-primary-foreground py-6 text-sm uppercase tracking-wider font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Add to Cart {selectedPrice && `— ${formatPrice(Number(selectedPrice))}`}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
