import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getSessionId } from "@/lib/cart";
import { ArrowLeft, CreditCard, Smartphone } from "lucide-react";
import { Link } from "wouter";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY. Please add it to your environment variables.');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ cartItems, totalAmount }: { cartItems: any[], totalAmount: number }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "blik">("card");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    if (!stripe || !elements || !email) {
      toast({
        title: "Błąd",
        description: "Wypełnij wszystkie wymagane pola",
        variant: "destructive",
      });
      setIsProcessing(false);
      return;
    }

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/order-success`,
          receipt_email: email,
        },
      });

      if (error) {
        toast({
          title: "Błąd płatności",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Płatność pomyślna!",
          description: "Twoje klucze zostały wysłane na podany adres e-mail.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: "Wystąpił nieoczekiwany błąd",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Dane kontaktowe</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="email">Adres e-mail *</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="twoj@email.com"
              required
              data-testid="input-email"
            />
            <p className="text-sm text-muted-foreground">
              Klucze do gier zostaną wysłane na ten adres
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Metoda płatności</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setPaymentMethod("card")}
              className={`p-4 border rounded-lg text-center transition-colors ${
                paymentMethod === "card" 
                  ? "border-primary bg-primary/5" 
                  : "border-border hover:border-primary/50"
              }`}
              data-testid="payment-method-card"
            >
              <CreditCard className="w-8 h-8 mx-auto mb-2 text-primary" />
              <div className="font-semibold">Karta płatnicza</div>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("blik")}
              className={`p-4 border rounded-lg text-center transition-colors ${
                paymentMethod === "blik" 
                  ? "border-primary bg-primary/5" 
                  : "border-border hover:border-primary/50"
              }`}
              data-testid="payment-method-blik"
            >
              <Smartphone className="w-8 h-8 mx-auto mb-2 text-primary" />
              <div className="font-semibold">BLIK</div>
            </button>
          </div>
          
          <PaymentElement 
            options={{
              layout: "tabs",
              paymentMethodOrder: paymentMethod === "blik" ? ["blik", "card"] : ["card", "blik"]
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Podsumowanie zamówienia</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {cartItems.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>{item.product.title}</span>
                <span>{parseFloat(item.product.price).toFixed(2)} zł</span>
              </div>
            ))}
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Razem</span>
              <span data-testid="total-amount">{totalAmount.toFixed(2)} zł</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button 
        type="submit" 
        className="w-full" 
        size="lg" 
        disabled={!stripe || isProcessing}
        data-testid="button-pay"
      >
        {isProcessing ? "Przetwarzanie..." : `Zapłać ${totalAmount.toFixed(2)} zł`}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const sessionId = getSessionId();

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ["/api/cart", sessionId],
    enabled: !!sessionId,
  });

  const totalAmount = cartItems.reduce((sum: number, item: any) => 
    sum + (parseFloat(item.product.price) * item.quantity), 0
  );

  useEffect(() => {
    if (cartItems.length > 0 && totalAmount > 0) {
      apiRequest("POST", "/api/create-payment-intent", { 
        amount: totalAmount,
        currency: "pln",
        cartItems: cartItems.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.product.price
        }))
      })
        .then((res) => res.json())
        .then((data) => {
          setClientSecret(data.clientSecret);
        })
        .catch((error) => {
          console.error("Error creating payment intent:", error);
        });
    }
  }, [cartItems, totalAmount]);

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" data-testid="loading-spinner" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold mb-4">Koszyk jest pusty</h2>
            <p className="text-muted-foreground mb-6">
              Dodaj produkty do koszyka, aby przejść do płatności
            </p>
            <Link to="/">
              <Button data-testid="button-return-home">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Powrót do sklepu
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" data-testid="loading-payment" />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <Link to="/">
              <Button variant="ghost" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Powrót do sklepu
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-white mt-4">Płatność</h1>
          </div>

          <Elements 
            stripe={stripePromise} 
            options={{ 
              clientSecret,
              appearance: {
                theme: 'stripe',
                variables: {
                  colorPrimary: 'hsl(217, 91%, 60%)',
                  colorBackground: '#ffffff',
                  colorText: 'hsl(222, 84%, 5%)',
                  colorDanger: 'hsl(0, 84%, 60%)',
                  fontFamily: 'Inter, sans-serif',
                  borderRadius: '8px'
                }
              }
            }}
          >
            <CheckoutForm cartItems={cartItems} totalAmount={totalAmount} />
          </Elements>
        </div>
      </div>
    </div>
  );
}
