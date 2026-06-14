import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Login() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const loginUrl = getLoginUrl();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-md">
          <div className="glass-card rounded-lg p-8 md:p-10">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="font-serif text-3xl gold-gradient mb-2">Welcome</h1>
              <p className="text-muted-foreground text-sm">
                Sign in to access your account, track orders, and enjoy a personalized experience.
              </p>
            </div>

            {/* Sign In Options */}
            <div className="space-y-3 mb-6">
              {/* Google Sign In */}
              <a href={loginUrl} className="block">
                <Button
                  variant="outline"
                  className="w-full py-6 border-border hover:border-primary/50 hover:bg-secondary/50 transition-all duration-200"
                >
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Sign in with Google
                </Button>
              </a>

              {/* Email/Password Sign In */}
              <a href={loginUrl} className="block">
                <Button
                  variant="outline"
                  className="w-full py-6 border-border hover:border-primary/50 hover:bg-secondary/50 transition-all duration-200"
                >
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  Sign in with Email
                </Button>
              </a>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>

            {/* Guest Checkout Link */}
            <div className="text-center">
              <p className="text-muted-foreground text-sm mb-3">
                Just want to place an order?
              </p>
              <Button
                variant="ghost"
                onClick={() => navigate("/checkout")}
                className="text-primary hover:text-primary/80 underline underline-offset-4"
              >
                Continue as Guest
              </Button>
            </div>

            {/* Trust Signals */}
            <div className="mt-8 pt-6 border-t border-border/50 text-center">
              <div className="flex items-center justify-center gap-4 text-muted-foreground/60">
                <div className="flex items-center gap-1 text-xs">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Secure
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  Protected
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Verified
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
