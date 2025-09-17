import { Product } from "@shared/schema";

export interface ProductFilters {
  platform?: string;
  category?: string;
  genre?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params = new URLSearchParams();
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, value.toString());
    }
  });

  const response = await fetch(`/api/products?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }
  
  return response.json();
}

export async function fetchProduct(id: string): Promise<Product> {
  const response = await fetch(`/api/products/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch product');
  }
  
  return response.json();
}

export function formatPrice(price: string | number): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  return numPrice.toFixed(2) + ' zł';
}

export function calculateSavings(originalPrice: string, currentPrice: string): {
  amount: number;
  percentage: number;
} {
  const original = parseFloat(originalPrice);
  const current = parseFloat(currentPrice);
  const amount = original - current;
  const percentage = Math.round((amount / original) * 100);
  
  return { amount, percentage };
}
