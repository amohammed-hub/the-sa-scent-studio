import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Shield, Truck, Droplets, FlaskConical, Package, Instagram } from "lucide-react";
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
              <h3 className="font-serif text-xl mb-2">Worldwide Shipping</h3>
              <p className="text-muted-foreground text-sm">Carefully packaged and shipped worldwide to your doorstep.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 border-t border-border/30 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-primary/10 blur-2xl" />
        </div>
        <div className="container relative z-10">
          <div className="text-center mb-16">
            <p className="text-primary uppercase tracking-[0.2em] text-sm mb-2">The Process</p>
            <h2 className="font-serif text-4xl md:text-5xl gold-gradient">How It Works</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              We bring you authentic luxury fragrances in smaller, affordable quantities — so you can experience the best without the full-bottle commitment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="relative text-center group">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full glass-card flex items-center justify-center group-hover:border-primary/50 transition-colors duration-300">
                <FlaskConical className="w-9 h-9 text-primary" />
              </div>
              <div className="absolute top-10 left-[60%] right-0 h-px bg-gradient-to-r from-primary/40 to-transparent hidden md:block" />
              <span className="text-primary/60 text-xs uppercase tracking-wider font-medium">Step 1</span>
              <h3 className="font-serif text-lg mt-2 mb-2">We Source</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                We purchase original, sealed bottles from authorized retailers and trusted sources.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative text-center group">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full glass-card flex items-center justify-center group-hover:border-primary/50 transition-colors duration-300">
                <Droplets className="w-9 h-9 text-primary" />
              </div>
              <div className="absolute top-10 left-[60%] right-0 h-px bg-gradient-to-r from-primary/40 to-transparent hidden md:block" />
              <span className="text-primary/60 text-xs uppercase tracking-wider font-medium">Step 2</span>
              <h3 className="font-serif text-lg mt-2 mb-2">We Decant</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Each fragrance is carefully hand-decanted into premium glass atomizer bottles in a clean environment.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative text-center group">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full glass-card flex items-center justify-center group-hover:border-primary/50 transition-colors duration-300">
                <Package className="w-9 h-9 text-primary" />
              </div>
              <div className="absolute top-10 left-[60%] right-0 h-px bg-gradient-to-r from-primary/40 to-transparent hidden md:block" />
              <span className="text-primary/60 text-xs uppercase tracking-wider font-medium">Step 3</span>
              <h3 className="font-serif text-lg mt-2 mb-2">We Package</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Bottles are labeled, sealed with parafilm, and packaged in protective materials for safe transit.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative text-center group">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full glass-card flex items-center justify-center group-hover:border-primary/50 transition-colors duration-300">
                <Truck className="w-9 h-9 text-primary" />
              </div>
              <span className="text-primary/60 text-xs uppercase tracking-wider font-medium">Step 4</span>
              <h3 className="font-serif text-lg mt-2 mb-2">We Ship</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Your decant is shipped worldwide with tracking. Enjoy luxury fragrances at a fraction of the price.
              </p>
            </div>
          </div>

          <div className="text-center mt-16">
            <div className="inline-flex items-center gap-3 glass-card px-6 py-3 rounded-full">
              <Shield className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Every order includes proof of authenticity from the original bottle</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Fragrances */}
      <section className="py-20 border-t border-border/30">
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

      {/* Instagram / Social Proof Section */}
      <section className="py-24 border-t border-border/30 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
        </div>
        <div className="container relative z-10">
          <div className="text-center mb-12">
            <p className="text-primary uppercase tracking-[0.2em] text-sm mb-2">Follow Us</p>
            <h2 className="font-serif text-4xl md:text-5xl gold-gradient">@thesascentstudio</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
              Join our community of fragrance enthusiasts. Follow us for new arrivals, scent recommendations, and exclusive offers.
            </p>
          </div>

          {/* Instagram-style grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            <div className="aspect-square glass-card rounded-lg overflow-hidden group cursor-pointer">
              <img
                src="/manus-storage/bottle_midnight_dusk_1983ee13.png"
                alt="Midnight Dusk Collection"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            <div className="aspect-square glass-card rounded-lg overflow-hidden group cursor-pointer">
              <img
                src="/manus-storage/bottle_green_gold_a03e65ac.png"
                alt="Signature Collection"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            <div className="aspect-square glass-card rounded-lg overflow-hidden flex items-center justify-center bg-gradient-to-br from-secondary to-background group cursor-pointer">
              <div className="text-center p-4">
                <Droplets className="w-10 h-10 text-primary/60 mx-auto mb-3" />
                <p className="text-xs text-muted-foreground uppercase tracking-wider">New Arrivals</p>
                <p className="text-xs text-primary mt-1">Coming Soon</p>
              </div>
            </div>
            <div className="aspect-square glass-card rounded-lg overflow-hidden flex items-center justify-center bg-gradient-to-br from-secondary to-background group cursor-pointer">
              <div className="text-center p-4">
                <Sparkles className="w-10 h-10 text-primary/60 mx-auto mb-3" />
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Exclusive</p>
                <p className="text-xs text-primary mt-1">Offers</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <a
              href="https://instagram.com/thesascentstudio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 glass-card px-6 py-3 rounded-full hover:border-primary/50 transition-colors duration-300"
            >
              <Instagram className="w-5 h-5 text-primary" />
              <span className="text-sm text-foreground">Follow on Instagram</span>
            </a>
            <a
              href="https://facebook.com/thesascentstudio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 glass-card px-6 py-3 rounded-full hover:border-primary/50 transition-colors duration-300"
            >
              <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span className="text-sm text-foreground">Follow on Facebook</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="text-center md:text-left">
              <img
                src="/manus-storage/sa_scent_studio_logo_221a93b0.jpeg"
                alt="The SA Scent Studio"
                className="h-16 rounded-full mb-4 mx-auto md:mx-0"
              />
              <p className="text-muted-foreground text-sm">Authentic Perfume Decants</p>
              <p className="text-muted-foreground/80 text-xs mt-2">Experience luxury without the commitment.</p>
            </div>
            <div className="text-center">
              <h4 className="font-serif text-lg text-foreground mb-4">Quick Links</h4>
              <div className="flex flex-col gap-2">
                <Link href="/catalog" className="text-muted-foreground text-sm hover:text-primary transition-colors">Collection</Link>
                <Link href="/cart" className="text-muted-foreground text-sm hover:text-primary transition-colors">Cart</Link>
                <Link href="/my-orders" className="text-muted-foreground text-sm hover:text-primary transition-colors">My Orders</Link>
              </div>
            </div>
            <div className="text-center md:text-right">
              <h4 className="font-serif text-lg text-foreground mb-4">Connect</h4>
              <div className="flex flex-col gap-2">
                <a href="https://wa.me/916301742267" target="_blank" rel="noopener noreferrer" className="text-muted-foreground text-sm hover:text-primary transition-colors">WhatsApp</a>
                <a href="https://instagram.com/thesascentstudio" target="_blank" rel="noopener noreferrer" className="text-muted-foreground text-sm hover:text-primary transition-colors">Instagram</a>
                <a href="https://facebook.com/thesascentstudio" target="_blank" rel="noopener noreferrer" className="text-muted-foreground text-sm hover:text-primary transition-colors">Facebook</a>
              </div>
            </div>
          </div>
          <div className="border-t border-border/30 pt-8 text-center">
            <p className="text-muted-foreground/60 text-xs">&copy; {new Date().getFullYear()} The SA Scent Studio. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
