import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getSessionId } from "@/lib/cart";
import { Search, ShoppingCart, User, Heart, Gamepad2 } from "lucide-react";
import { Link } from "wouter";

interface NavbarProps {
  onCartToggle: () => void;
  onSearch: (search: string) => void;
}

export default function Navbar({ onCartToggle, onSearch }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const sessionId = getSessionId();

  const { data: cartItems = [] } = useQuery({
    queryKey: ["/api/cart", sessionId],
    enabled: !!sessionId,
  });

  const cartCount = cartItems.reduce((sum: number, item: any) => sum + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link to="/">
            <div className="flex items-center space-x-2 cursor-pointer" data-testid="logo">
              <Gamepad2 className="w-8 h-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">GnomeKey.pl</h1>
            </div>
          </Link>
          
          {/* Search Bar */}
          <div className="flex-1 max-w-2xl mx-8">
            <form onSubmit={handleSearch} className="relative">
              <Input
                type="text"
                placeholder="Szukaj gier, kluczy, kart podarunkowych..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3"
                data-testid="search-input"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            </form>
          </div>
          
          {/* Header Actions */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" data-testid="button-account">
              <User className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" data-testid="button-wishlist">
              <Heart className="w-5 h-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onCartToggle}
              className="relative pulse-glow"
              data-testid="button-cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                  data-testid="cart-count"
                >
                  {cartCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="border-t border-border py-2">
          <div className="flex space-x-8">
            <a href="#" className="text-primary font-semibold" data-testid="nav-all-games">Wszystkie gry</a>
            <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-gift-cards">Karty podarunkowe</a>
            <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-popular">Najpopularniejsze</a>
            <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-new">Nowości</a>
            <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-deals">Promocje</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
