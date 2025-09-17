import { Product } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart, Heart, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { getSessionId } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/cart", {
        sessionId,
        productId: product.id,
        quantity: 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart", sessionId] });
      toast({
        title: "Dodano do koszyka",
        description: `${product.title} został dodany do koszyka`,
      });
    },
    onError: () => {
      toast({
        title: "Błąd",
        description: "Nie udało się dodać produktu do koszyka",
        variant: "destructive",
      });
    },
  });

  const requirements = product.requirements ? JSON.parse(product.requirements) : null;
  const savings = product.originalPrice 
    ? parseFloat(product.originalPrice) - parseFloat(product.price)
    : 0;
  const savingsPercent = product.originalPrice
    ? Math.round((savings / parseFloat(product.originalPrice)) * 100)
    : 0;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="modal-product">
        <DialogHeader>
          <DialogTitle className="text-2xl" data-testid="modal-title">
            {product.title}
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4"
            onClick={onClose}
            data-testid="button-close-modal"
          >
            <X className="w-4 h-4" />
          </Button>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <img 
              src={product.imageUrl} 
              alt={product.title}
              className="w-full rounded-lg mb-4"
              data-testid="img-modal-product"
            />
            
            {/* Additional screenshots would go here */}
            <div className="grid grid-cols-3 gap-2">
              <img 
                src={product.imageUrl} 
                alt="Screenshot 1" 
                className="rounded cursor-pointer hover:opacity-80 transition-opacity"
              />
              <img 
                src={product.imageUrl} 
                alt="Screenshot 2" 
                className="rounded cursor-pointer hover:opacity-80 transition-opacity"
              />
              <img 
                src={product.imageUrl} 
                alt="Screenshot 3" 
                className="rounded cursor-pointer hover:opacity-80 transition-opacity"
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center mb-4">
              <div className="flex items-center mr-4">
                <Star className="w-5 h-5 text-accent fill-current mr-1" />
                <span className="font-semibold" data-testid="modal-rating">
                  {product.rating || "0"}
                </span>
                <span className="text-muted-foreground ml-1" data-testid="modal-review-count">
                  ({product.reviewCount || 0} opinii)
                </span>
              </div>
              <Badge 
                variant={product.platform === "Steam" ? "default" : "secondary"}
                data-testid="modal-platform"
              >
                {product.platform}
              </Badge>
            </div>
            
            <div className="mb-6">
              {product.originalPrice && (
                <div className="text-sm text-muted-foreground line-through" data-testid="modal-original-price">
                  {parseFloat(product.originalPrice).toFixed(2)} zł
                </div>
              )}
              <div className="text-3xl font-bold text-primary" data-testid="modal-price">
                {parseFloat(product.price).toFixed(2)} zł
              </div>
              {savings > 0 && (
                <div className="text-sm text-accent" data-testid="modal-savings">
                  Oszczędzasz {savings.toFixed(2)} zł ({savingsPercent}%)
                </div>
              )}
            </div>

            {requirements && (
              <div className="mb-6">
                <h4 className="font-semibold mb-2">Wymagania systemowe:</h4>
                <ul className="text-sm text-muted-foreground space-y-1" data-testid="modal-requirements">
                  {requirements.minimum && (
                    <>
                      <li>• System: {requirements.minimum.os}</li>
                      <li>• Procesor: {requirements.minimum.processor}</li>
                      <li>• Pamięć: {requirements.minimum.memory}</li>
                      <li>• Grafika: {requirements.minimum.graphics}</li>
                    </>
                  )}
                </ul>
              </div>
            )}
            
            <div className="mb-6">
              <h4 className="font-semibold mb-2">Opis produktu:</h4>
              <p className="text-muted-foreground" data-testid="modal-description">
                {product.description}
              </p>
            </div>

            {product.features && product.features.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold mb-2">Cechy:</h4>
                <div className="flex flex-wrap gap-2" data-testid="modal-features">
                  {product.features.map((feature, index) => (
                    <Badge key={index} variant="outline">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex space-x-4">
              <Button 
                className="flex-1" 
                onClick={() => addToCartMutation.mutate()}
                disabled={addToCartMutation.isPending || !product.inStock}
                data-testid="button-add-to-cart-modal"
              >
                {addToCartMutation.isPending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <ShoppingCart className="w-4 h-4 mr-2" />
                )}
                {product.inStock ? "Dodaj do koszyka" : "Brak w magazynie"}
              </Button>
              <Button variant="outline" size="icon" data-testid="button-wishlist-modal">
                <Heart className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
