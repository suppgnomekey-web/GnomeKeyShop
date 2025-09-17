import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

interface FiltersSidebarProps {
  filters: {
    platform: string;
    category: string;
    genre: string;
    minPrice: number;
    maxPrice: number;
    search: string;
  };
  onFiltersChange: (filters: any) => void;
}

export default function FiltersSidebar({ filters, onFiltersChange }: FiltersSidebarProps) {
  const updateFilter = (key: string, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const platforms = ["Steam", "Epic Games", "Origin", "Uplay", "Roblox", "Riot"];
  const categories = ["game", "gift_card"];
  const genres = ["Action", "RPG", "Strategy", "Simulation", "Sports"];

  return (
    <aside className="w-64 h-fit" data-testid="filters-sidebar">
      <Card>
        <CardHeader>
          <CardTitle>Filtry</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Platform Filter */}
          <div>
            <h4 className="font-semibold mb-3 text-foreground">Platforma</h4>
            <div className="space-y-2">
              {platforms.map((platform) => (
                <div key={platform} className="flex items-center space-x-2">
                  <Checkbox
                    id={`platform-${platform}`}
                    checked={filters.platform === platform}
                    onCheckedChange={(checked) => 
                      updateFilter("platform", checked ? platform : "")
                    }
                    data-testid={`filter-platform-${platform.toLowerCase()}`}
                  />
                  <Label 
                    htmlFor={`platform-${platform}`} 
                    className="text-sm cursor-pointer"
                  >
                    {platform}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <h4 className="font-semibold mb-3 text-foreground">Kategoria</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="category-games"
                  checked={filters.category === "game"}
                  onCheckedChange={(checked) => 
                    updateFilter("category", checked ? "game" : "")
                  }
                  data-testid="filter-category-games"
                />
                <Label htmlFor="category-games" className="text-sm cursor-pointer">
                  Gry
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="category-gift-cards"
                  checked={filters.category === "gift_card"}
                  onCheckedChange={(checked) => 
                    updateFilter("category", checked ? "gift_card" : "")
                  }
                  data-testid="filter-category-gift-cards"
                />
                <Label htmlFor="category-gift-cards" className="text-sm cursor-pointer">
                  Karty podarunkowe
                </Label>
              </div>
            </div>
          </div>
          
          {/* Price Range */}
          <div>
            <h4 className="font-semibold mb-3 text-foreground">Zakres cen</h4>
            <div className="space-y-4">
              <Slider
                value={[filters.minPrice, filters.maxPrice]}
                onValueChange={([min, max]) => {
                  updateFilter("minPrice", min);
                  updateFilter("maxPrice", max);
                }}
                max={500}
                min={0}
                step={5}
                className="w-full"
                data-testid="filter-price-range"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span data-testid="filter-price-min">{filters.minPrice} zł</span>
                <span data-testid="filter-price-max">{filters.maxPrice} zł</span>
              </div>
            </div>
          </div>
          
          {/* Genre Filter */}
          <div>
            <h4 className="font-semibold mb-3 text-foreground">Gatunek</h4>
            <div className="space-y-2">
              {genres.map((genre) => (
                <div key={genre} className="flex items-center space-x-2">
                  <Checkbox
                    id={`genre-${genre}`}
                    checked={filters.genre === genre}
                    onCheckedChange={(checked) => 
                      updateFilter("genre", checked ? genre : "")
                    }
                    data-testid={`filter-genre-${genre.toLowerCase()}`}
                  />
                  <Label 
                    htmlFor={`genre-${genre}`} 
                    className="text-sm cursor-pointer"
                  >
                    {genre}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}
