import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { useCart } from "@/contexts/CartContext";
import { ShoppingBag, User, Menu, X, LogOut, Heart, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CurrencySelector } from "@/components/CurrencySelector";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/catalog", label: "Collection" },
    { href: "/quiz", label: "Find Your Scent" },
  ];

  if (isAuthenticated) {
    navLinks.push({ href: "/my-orders", label: "My Orders" });
  }

  if (user?.role === "admin") {
    navLinks.push({ href: "/admin", label: "Admin" });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/50">
      <div className="container flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/manus-storage/sa_scent_studio_logo_221a93b0.jpeg"
            alt="The SA Scent Studio"
            className="h-10 md:h-12 w-auto rounded-full"
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm uppercase tracking-widest transition-colors hover:text-primary ${
                location === link.href ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <CurrencySelector />
          </div>
          {isAuthenticated && (
            <Link href="/wishlist" className="relative p-2 hover:text-primary transition-colors">
              <Heart className="w-5 h-5" />
            </Link>
          )}
          <Link href="/cart" className="relative p-2 hover:text-primary transition-colors">
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{user?.name || "Account"}</span>
              <Button variant="ghost" size="sm" onClick={() => logout()} className="text-muted-foreground hover:text-primary">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Link href="/login" className="hidden md:block">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                <User className="w-4 h-4 mr-1" />
                Sign In
              </Button>
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-background border-b border-border">
          <div className="container py-4 flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`text-sm uppercase tracking-widest py-2 ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <Link href="/login" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-widest py-2 text-muted-foreground">
                Sign In
              </Link>
            )}
            {isAuthenticated && (
              <button onClick={() => { logout(); setMobileOpen(false); }} className="text-sm uppercase tracking-widest py-2 text-muted-foreground text-left">
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
