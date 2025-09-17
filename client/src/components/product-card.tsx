import { Product } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { getSessionId } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
  onView: (product: Product) => void;
}

export default function ProductCard({ product, onView }: ProductCardProps) {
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
    onError: (error: any) => {
      toast({
        title: "Błąd",
        description: "Nie udało się dodać produktu do koszyka",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCartMutation.mutate();
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "steam":
        return "bg-primary text-primary-foreground";
      case "epic games":
        return "bg-gray-800 text-white";
      case "roblox":
        return "bg-accent text-accent-foreground";
      case "riot":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  return (
    <Card 
      className="product-hover cursor-pointer overflow-hidden"
      onClick={() => onView(product)}
      data-testid={`card-product-${product.id}`}
    >
      <div className="relative">
        <img 
          src={product.imageUrl} 
          alt={product.title}
          className="w-full h-48 object-cover"
          data-testid={`img-product-${product.id}`}
        />
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge className={getPlatformColor(product.platform)} data-testid={`badge-platform-${product.id}`}>
            {product.platform}
          </Badge>
          {product.rating && (
            <div className="flex items-center" data-testid={`rating-${product.id}`}>
              <Star className="w-4 h-4 text-accent fill-current mr-1" />
              <span className="text-sm text-muted-foreground">{product.rating}</span>
            </div>
          )}
        </div>
        
        <h3 className="font-bold text-foreground mb-2 line-clamp-2" data-testid={`text-title-${product.id}`}>
          {product.title}
        </h3>
        
        <div className="flex items-center justify-between">
          <div>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through" data-testid={`text-original-price-${product.id}`}>
                {parseFloat(product.originalPrice).toFixed(2)} zł
              </span>
            )}
            <span className="text-lg font-bold text-foreground ml-2" data-testid={`text-price-${product.id}`}>
              {parseFloat(product.price).toFixed(2)} zł
            </span>
          </div>
          <Button
            size="sm"
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending || !product.inStock}
            data-testid={`button-add-cart-${product.id}`}
          >
            {addToCartMutation.isPending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <ShoppingCart className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
