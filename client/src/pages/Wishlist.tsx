import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useCurrency } from "@/contexts/CurrencyContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function Wishlist() {
  const { user, isAuthenticated, loading } = useAuth();
  const { formatPrice } = useCurrency();
  const { addItem } = useCart();

  const { data: wishlistItems, refetch } = trpc.wishlist.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: fragrances } = trpc.fragrance.list.useQuery();

  const toggleMutation = trpc.wishlist.toggle.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const wishlistFragrances = fragrances?.filter((f) =>
    wishlistItems?.some((w) => w.fragranceId === f.id)
  ) || [];

  const handleRemove = (fragranceId: number) => {
    toggleMutation.mutate({ fragranceId });
    toast.success("Removed from wishlist");
  };

  const handleAddToCart = (fragrance: any) => {
    const price = fragrance.price5ml || fragrance.price10ml || fragrance.price30ml;
    const size = fragrance.price5ml ? "5ml" : fragrance.price10ml ? "10ml" : "30ml";
    addItem({
      fragranceId: fragrance.id,
      fragranceName: fragrance.name,
      brand: fragrance.brand,
      size,
      price: parseFloat(price),
      quantity: 1,
      imageUrl: fragrance.imageUrl,
    });
    toast.success("Added to cart");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <Heart className="w-16 h-16 text-gold mx-auto mb-6" />
          <h1 className="text-3xl font-serif text-foreground mb-4">Your Wishlist</h1>
          <p className="text-muted-foreground mb-8">
            Sign in to save your favorite fragrances and access them anytime.
          </p>
          <a href={getLoginUrl()}>
            <Button className="bg-gold text-black hover:bg-gold/90">
              Sign In to View Wishlist
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-12">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-8 h-8 text-gold" />
          <h1 className="text-3xl font-serif text-foreground">My Wishlist</h1>
          {wishlistFragrances.length > 0 && (
            <span className="text-sm text-muted-foreground">
              ({wishlistFragrances.length} {wishlistFragrances.length === 1 ? "item" : "items"})
            </span>
          )}
        </div>

        {wishlistFragrances.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-20 h-20 text-muted-foreground/30 mx-auto mb-6" />
            <h2 className="text-xl text-foreground mb-3">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">
              Browse our collection and tap the heart icon to save fragrances you love.
            </p>
            <Link href="/catalog">
              <Button className="bg-gold text-black hover:bg-gold/90">
                Explore Collection
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistFragrances.map((fragrance) => (
              <div
                key={fragrance.id}
                className="bg-card border border-border rounded-lg overflow-hidden group hover:border-gold/50 transition-all duration-300"
              >
                {fragrance.imageUrl ? (
                  <div className="aspect-square bg-muted overflow-hidden">
                    <img
                      src={fragrance.imageUrl}
                      alt={fragrance.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ) : (
                  <div className="aspect-square bg-gradient-to-br from-gold/10 to-transparent flex items-center justify-center">
                    <ShoppingBag className="w-12 h-12 text-gold/40" />
                  </div>
                )}
                <div className="p-5">
                  <p className="text-xs text-gold uppercase tracking-wider mb-1">
                    {fragrance.brand}
                  </p>
                  <h3 className="text-lg font-serif text-foreground mb-2">
                    {fragrance.name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    {fragrance.price5ml && <span>5ml: {formatPrice(parseFloat(fragrance.price5ml))}</span>}
                    {fragrance.price10ml && <span>10ml: {formatPrice(parseFloat(fragrance.price10ml))}</span>}
                    {fragrance.price30ml && <span>30ml: {formatPrice(parseFloat(fragrance.price30ml))}</span>}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleAddToCart(fragrance)}
                      className="flex-1 bg-gold text-black hover:bg-gold/90 text-sm"
                    >
                      <ShoppingBag className="w-4 h-4 mr-1" />
                      Add to Cart
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemove(fragrance.id)}
                      className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
