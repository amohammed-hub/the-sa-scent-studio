import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Shield, Truck } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";

export default function Home() {
  const { data: featured, isLoading } = trpc.fragrance.featured.useQuery();
  const { formatPrice } = useCurrency();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-[oklch(0.15_0.02_85)]" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-primary/5 blur-2xl" />
        </div>

        <div className="container relative z-10 flex flex-col lg:flex-row items-center gap-12 py-20">
          <div className="flex-1 text-center lg:text-left">
            <p className="text-primary uppercase tracking-[0.3em] text-sm font-medium mb-4">
              Authentic Perfume Decants
            </p>
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-light leading-[0.9] mb-6">
              <span className="text-foreground/60 text-4xl md:text-5xl lg:text-6xl">The</span>
              <br />
              <span className="gold-gradient">SA Scent</span>
              <br />
              <span className="text-foreground">Studio</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed">
              Experience luxury fragrances without the commitment. Authentic decants from the world's most coveted perfume houses.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/catalog">
                <Button className="gold-bg-gradient text-primary-foreground px-8 py-6 text-sm uppercase tracking-wider font-medium hover:opacity-90 transition-opacity">
                  Explore Collection
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex-1 flex justify-center">
            <div className="relative flex items-end gap-4">
              <div className="absolute inset-0 gold-bg-gradient opacity-20 blur-3xl rounded-full scale-75" />
              <img
                src="/manus-storage/bottle_midnight_dusk_1983ee13.png"
                alt="The SA Scent Studio - Midnight Dusk"
                className="relative z-10 w-48 md:w-56 h-auto object-contain drop-shadow-2xl rounded-lg"
              />
              <img
                src="/manus-storage/bottle_green_gold_a03e65ac.png"
                alt="The SA Scent Studio - Signature Collection"
                className="relative z-10 w-40 md:w-48 h-auto object-contain drop-shadow-2xl rounded-lg -ml-8 mt-8"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-border/30">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-8 glass-card rounded-lg">
              <Shield className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-serif text-xl mb-2">100% Authentic</h3>
              <p className="text-muted-foreground text-sm">Every decant sourced directly from original bottles with proof of purchase.</p>
            </div>
            <div className="text-center p-8 glass-card rounded-lg">
              <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-serif text-xl mb-2">Premium Quality</h3>
              <p className="text-muted-foreground text-sm">Hand-decanted with care into high-quality glass atomizers.</p>
            </div>
            <div className="text-center p-8 glass-card rounded-lg">
              <Truck className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-serif text-xl mb-2">Fast Shipping</h3>
              <p className="text-muted-foreground text-sm">Carefully packaged and shipped to your doorstep.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Fragrances */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <p className="text-primary uppercase tracking-[0.2em] text-sm mb-2">Curated Selection</p>
            <h2 className="font-serif text-4xl md:text-5xl gold-gradient">Featured Fragrances</h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-lg p-6 animate-pulse">
                  <div className="w-full h-48 bg-muted rounded mb-4" />
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : featured && featured.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured.map((fragrance) => (
                <Link key={fragrance.id} href={`/fragrance/${fragrance.id}`}>
                  <div className="glass-card rounded-lg overflow-hidden group cursor-pointer transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
                    <div className="aspect-square bg-gradient-to-br from-secondary to-background flex items-center justify-center overflow-hidden">
                      {fragrance.imageUrl ? (
                        <img src={fragrance.imageUrl} alt={fragrance.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="text-center p-6">
                          <Sparkles className="w-12 h-12 text-primary/40 mx-auto mb-2" />
                          <p className="text-muted-foreground text-sm font-serif">{fragrance.brand}</p>
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <p className="text-xs text-primary uppercase tracking-wider mb-1">{fragrance.brand}</p>
                      <h3 className="font-serif text-xl text-foreground mb-2">{fragrance.name}</h3>
                      <p className="text-muted-foreground text-sm">
                        From {formatPrice(Number(fragrance.price5ml || fragrance.price10ml || 0))}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Featured fragrances coming soon.</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/catalog">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8 py-6 uppercase tracking-wider text-sm">
                View Full Collection
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-12">
        <div className="container text-center">
          <img
            src="/manus-storage/sa_scent_studio_logo_221a93b0.jpeg"
            alt="The SA Scent Studio"
            className="h-16 mx-auto mb-4 rounded-full"
          />
          <p className="text-muted-foreground text-sm">Authentic Perfume Decants</p>
          <p className="text-muted-foreground/60 text-xs mt-4">&copy; {new Date().getFullYear()} The SA Scent Studio. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
