import Navbar from "@/components/Navbar";
import { useParams } from "wouter";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package } from "lucide-react";

export default function OrderConfirmation() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-24 pb-20">
        <div className="container max-w-lg text-center">
          <div className="glass-card rounded-lg p-10">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="font-serif text-3xl mb-2">Order Confirmed!</h1>
            <p className="text-muted-foreground mb-6">
              Thank you for your order. Your order number is:
            </p>
            <div className="bg-secondary rounded-lg p-4 mb-6">
              <p className="text-primary font-mono text-2xl font-bold">#{orderId}</p>
            </div>
            <p className="text-muted-foreground text-sm mb-8">
              We'll prepare your authentic decants with care and notify you once shipped.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/my-orders">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground uppercase tracking-wider text-sm px-6 py-5">
                  <Package className="w-4 h-4 mr-2" />
                  View My Orders
                </Button>
              </Link>
              <Link href="/catalog">
                <Button className="gold-bg-gradient text-primary-foreground uppercase tracking-wider text-sm px-6 py-5 hover:opacity-90">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
