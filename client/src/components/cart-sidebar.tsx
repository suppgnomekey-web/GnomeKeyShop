import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/cart";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Trash2, X, ShoppingBag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartSidebar({ isOpen, onClose }: CartSidebarProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ["/api/cart", sessionId],
    enabled: !!sessionId && isOpen,
  });

  const removeFromCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      return apiRequest("DELETE", `/api/cart/${sessionId}/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart", sessionId] });
      toast({
        title: "Usunięto z koszyka",
        description: "Produkt został usunięty z koszyka",
      });
    },
    onError: () => {
      toast({
        title: "Błąd",
        description: "Nie udało się usunąć produktu z koszyka",
        variant: "destructive",
      });
    },
  });

  const totalAmount = cartItems.reduce((sum: number, item: any) => 
    sum + (parseFloat(item.product.price) * item.quantity), 0
  );

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
          data-testid="cart-backdrop"
        />
      )}
      
      {/* Sidebar */}
      <div 
        className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        data-testid="cart-sidebar"
      >
        <div className="p-6 border-b border-border">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-foreground" data-testid="cart-title">
              Koszyk
            </h3>
            <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-cart">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 max-h-[calc(100vh-200px)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : cartItems.length === 0 ? (
            <div className="text-center py-8" data-testid="empty-cart">
              <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h4 className="text-lg font-semibold mb-2">Koszyk jest pusty</h4>
              <p className="text-muted-foreground">Dodaj produkty, aby kontynuować zakupy</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item: any) => (
                <div 
                  key={item.id} 
                  className="flex items-center space-x-4 p-4 bg-secondary rounded-lg"
                  data-testid={`cart-item-${item.product.id}`}
                >
                  <img 
                    src={item.product.imageUrl} 
                    alt={item.product.title}
                    className="w-12 h-12 rounded object-cover"
                    data-testid={`cart-item-image-${item.product.id}`}
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm" data-testid={`cart-item-title-${item.product.id}`}>
                      {item.product.title}
                    </h4>
                    <p className="text-muted-foreground text-sm" data-testid={`cart-item-price-${item.product.id}`}>
                      {parseFloat(item.product.price).toFixed(2)} zł
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-xs text-muted-foreground" data-testid={`cart-item-quantity-${item.product.id}`}>
                        Ilość: {item.quantity}
                      </p>
                    )}
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => removeFromCartMutation.mutate(item.product.id)}
                    disabled={removeFromCartMutation.isPending}
                    data-testid={`button-remove-${item.product.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-border bg-white">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold">Razem:</span>
              <span className="text-xl font-bold text-primary" data-testid="cart-total">
                {totalAmount.toFixed(2)} zł
              </span>
            </div>
            <Link to="/checkout">
              <Button 
                className="w-full" 
                size="lg"
                onClick={onClose}
                data-testid="button-checkout"
              >
                Przejdź do płatności
              </Button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
