import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Sparkles, Search, Filter, Heart } from "lucide-react";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function Catalog() {
  const { data: fragrances, isLoading } = trpc.fragrance.list.useQuery();
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const { formatPrice } = useCurrency();
  const { isAuthenticated } = useAuth();
  const { data: wishlistItems } = trpc.wishlist.list.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();
  const toggleWishlist = trpc.wishlist.toggle.useMutation({
    onSuccess: (data) => {
      toast.success(data.added ? "Added to wishlist" : "Removed from wishlist");
      utils.wishlist.list.invalidate();
    },
  });
  const wishlistIds = useMemo(() => new Set(wishlistItems?.map((w: any) => w.fragranceId) || []), [wishlistItems]);

  const categories = useMemo(() => {
    if (!fragrances) return [];
    const cats = new Set(fragrances.map((f) => f.category).filter(Boolean));
    return Array.from(cats) as string[];
  }, [fragrances]);

  const filtered = useMemo(() => {
    if (!fragrances) return [];
    return fragrances.filter((f) => {
      const matchSearch =
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.brand.toLowerCase().includes(search.toLowerCase());
      const matchGender = genderFilter === "all" || f.gender === genderFilter;
      const matchCategory = categoryFilter === "all" || f.category === categoryFilter;
      return matchSearch && matchGender && matchCategory;
    });
  }, [fragrances, search, genderFilter, categoryFilter]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container">
          {/* Header */}
          <div className="text-center mb-12">
            <p className="text-primary uppercase tracking-[0.2em] text-sm mb-2">Our Collection</p>
            <h1 className="font-serif text-4xl md:text-5xl gold-gradient">Fragrance Catalog</h1>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-10 max-w-3xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search fragrances..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-secondary border-border"
              />
            </div>
            <Select value={genderFilter} onValueChange={setGenderFilter}>
              <SelectTrigger className="w-full md:w-40 bg-secondary border-border">
                <SelectValue placeholder="Gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="men">Men</SelectItem>
                <SelectItem value="women">Women</SelectItem>
                <SelectItem value="unisex">Unisex</SelectItem>
              </SelectContent>
            </Select>
            {categories.length > 0 && (
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-40 bg-secondary border-border">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="glass-card rounded-lg p-4 animate-pulse">
                  <div className="aspect-square bg-muted rounded mb-4" />
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((fragrance) => (
                <div key={fragrance.id} className="relative">
                  {isAuthenticated && (
                    <button
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist.mutate({ fragranceId: fragrance.id }); }}
                      className="absolute top-3 right-3 z-10 p-2 bg-background/80 backdrop-blur-sm rounded-full hover:scale-110 transition-transform"
                    >
                      <Heart className={`w-4 h-4 transition-colors ${wishlistIds.has(fragrance.id) ? "fill-red-500 text-red-500" : "text-muted-foreground hover:text-red-400"}`} />
                    </button>
                  )}
                  <Link href={`/fragrance/${fragrance.id}`}>
                  <div className="glass-card rounded-lg overflow-hidden group cursor-pointer transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 h-full">
                    <div className="aspect-square bg-gradient-to-br from-secondary to-background flex items-center justify-center overflow-hidden">
                      {fragrance.imageUrl ? (
                        <img src={fragrance.imageUrl} alt={fragrance.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="text-center p-6">
                          <Sparkles className="w-10 h-10 text-primary/40 mx-auto mb-2" />
                          <p className="text-muted-foreground text-xs font-serif">{fragrance.brand}</p>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-primary uppercase tracking-wider mb-1">{fragrance.brand}</p>
                      <h3 className="font-serif text-lg text-foreground mb-1 line-clamp-1">{fragrance.name}</h3>
                      <p className="text-xs text-muted-foreground capitalize mb-2">{fragrance.gender}</p>
                      {fragrance.topNotes && (
                        <p className="text-xs text-muted-foreground/70 mb-3 line-clamp-1">Notes: {fragrance.topNotes}</p>
                      )}
                      <div className="flex gap-2 text-xs text-muted-foreground">
                        {fragrance.price5ml && <span className="bg-secondary px-2 py-1 rounded">5ml: {formatPrice(Number(fragrance.price5ml))}</span>}
                        {fragrance.price10ml && <span className="bg-secondary px-2 py-1 rounded">10ml: {formatPrice(Number(fragrance.price10ml))}</span>}
                        {fragrance.price30ml && <span className="bg-secondary px-2 py-1 rounded">30ml: {formatPrice(Number(fragrance.price30ml))}</span>}
                      </div>
                    </div>
                  </div>
                </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Sparkles className="w-12 h-12 text-primary/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No fragrances found.</p>
              <p className="text-muted-foreground/60 text-sm mt-1">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
