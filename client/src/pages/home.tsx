import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import FiltersSidebar from "@/components/filters-sidebar";
import ProductCard from "@/components/product-card";
import ProductModal from "@/components/product-modal";
import CartSidebar from "@/components/cart-sidebar";
import { Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [filters, setFilters] = useState({
    platform: "",
    category: "",
    genre: "",
    minPrice: 0,
    maxPrice: 500,
    search: "",
  });
  const [sortBy, setSortBy] = useState("popular");

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["/api/products", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value.toString());
      });
      
      const res = await fetch(`/api/products?${params}`);
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
  });

  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return parseFloat(a.price) - parseFloat(b.price);
      case "price-high":
        return parseFloat(b.price) - parseFloat(a.price);
      case "rating":
        return parseFloat(b.rating || "0") - parseFloat(a.rating || "0");
      case "newest":
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      default:
        return parseFloat(b.rating || "0") * (b.reviewCount || 0) - parseFloat(a.rating || "0") * (a.reviewCount || 0);
    }
  });

  return (
    <div className="gradient-bg min-h-screen">
      <Navbar 
        onCartToggle={() => setIsCartOpen(!isCartOpen)}
        onSearch={(search: string) => setFilters(prev => ({ ...prev, search }))}
      />
      
      {/* Hero Section */}
      <section className="relative py-16">
        <div className="container mx-auto px-4">
          <div className="text-center text-white mb-12">
            <h2 className="text-5xl font-bold mb-4">Najlepsze klucze do gier</h2>
            <p className="text-xl mb-8 opacity-90">Kupuj bezpiecznie klucze Steam, Epic Games, karty Roblox i więcej</p>
            <div className="flex justify-center space-x-4">
              <div className="glass-effect rounded-lg px-6 py-3" data-testid="feature-secure">
                <i className="fas fa-shield-alt text-accent mr-2"></i>
                <span>100% Bezpieczne</span>
              </div>
              <div className="glass-effect rounded-lg px-6 py-3" data-testid="feature-instant">
                <i className="fas fa-clock text-accent mr-2"></i>
                <span>Natychmiastowa dostawa</span>
              </div>
              <div className="glass-effect rounded-lg px-6 py-3" data-testid="feature-support">
                <i className="fas fa-headset text-accent mr-2"></i>
                <span>Wsparcie 24/7</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          <FiltersSidebar filters={filters} onFiltersChange={setFilters} />

          <main className="flex-1">
            {/* Sorting Options */}
            <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
              <div className="flex justify-between items-center">
                <div data-testid="results-count">
                  <span className="text-muted-foreground">Znaleziono</span>
                  <span className="font-bold text-foreground mx-1">{sortedProducts.length}</span>
                  <span className="text-muted-foreground">produktów</span>
                </div>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48" data-testid="sort-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popular">Sortuj: Najpopularniejsze</SelectItem>
                    <SelectItem value="price-low">Cena: od najniższej</SelectItem>
                    <SelectItem value="price-high">Cena: od najwyższej</SelectItem>
                    <SelectItem value="newest">Najnowsze</SelectItem>
                    <SelectItem value="rating">Najlepiej oceniane</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Product Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-lg overflow-hidden animate-pulse">
                    <div className="w-full h-48 bg-gray-200"></div>
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-6 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="products-grid">
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onView={setSelectedProduct}
                  />
                ))}
              </div>
            )}

            {!isLoading && sortedProducts.length === 0 && (
              <div className="text-center py-12" data-testid="no-products">
                <div className="text-6xl mb-4">🎮</div>
                <h3 className="text-xl font-semibold mb-2">Nie znaleziono produktów</h3>
                <p className="text-muted-foreground">Spróbuj zmienić filtry lub wyszukiwanie</p>
              </div>
            )}

            {/* Load More */}
            {sortedProducts.length > 0 && (
              <div className="text-center mt-12">
                <Button size="lg" className="px-8" data-testid="button-load-more">
                  Załaduj więcej produktów
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white/95 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <i className="fas fa-gamepad text-2xl text-primary"></i>
                <h3 className="text-xl font-bold text-foreground">GnomeKey.pl</h3>
              </div>
              <p className="text-muted-foreground">Najlepsze klucze do gier i karty podarunkowe w najniższych cenach.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Produkty</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Klucze Steam</a></li>
                <li><a href="#" className="hover:text-foreground">Karty podarunkowe</a></li>
                <li><a href="#" className="hover:text-foreground">Gry Epic Games</a></li>
                <li><a href="#" className="hover:text-foreground">Kody Roblox</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Wsparcie</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">FAQ</a></li>
                <li><a href="#" className="hover:text-foreground">Kontakt</a></li>
                <li><a href="#" className="hover:text-foreground">Regulamin</a></li>
                <li><a href="#" className="hover:text-foreground">Polityka prywatności</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Bezpieczne płatności</h4>
              <div className="flex space-x-2">
                <i className="fab fa-cc-visa text-2xl text-primary"></i>
                <i className="fab fa-cc-mastercard text-2xl text-primary"></i>
                <i className="fas fa-mobile-alt text-2xl text-primary"></i>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border pt-8 mt-8 text-center text-muted-foreground">
            <p>&copy; 2024 GnomeKey.pl. Wszystkie prawa zastrzeżone.</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}

      <CartSidebar 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
      />
    </div>
  );
}
