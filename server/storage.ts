import { type User, type InsertUser, type Product, type InsertProduct, type Order, type InsertOrder, type OrderItem, type InsertOrderItem, type CartItem, type InsertCartItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User>;

  // Products
  getProducts(filters?: {
    platform?: string;
    category?: string;
    genre?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
  }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;

  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  updateOrderStatus(id: string, status: string, paymentIntentId?: string): Promise<Order>;
  getUserOrders(userId: string): Promise<Order[]>;

  // Order Items
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;
  getOrderItems(orderId: string): Promise<OrderItem[]>;

  // Cart
  getCartItems(sessionId: string): Promise<(CartItem & { product: Product })[]>;
  addToCart(cartItem: InsertCartItem): Promise<CartItem>;
  removeFromCart(sessionId: string, productId: string): Promise<void>;
  clearCart(sessionId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private orderItems: Map<string, OrderItem> = new Map();
  private cartItems: Map<string, CartItem> = new Map();

  constructor() {
    this.seedProducts();
  }

  private seedProducts() {
    const sampleProducts: Product[] = [
      {
        id: "cyberpunk-2077",
        title: "Cyberpunk 2077",
        description: "Cyberpunk 2077 to przygodowa gra akcji typu RPG rozgrywająca się w Night City - megalopolis obsesyjnie skupionym na władzy, glamourze i modyfikacjach ciała.",
        price: "89.99",
        originalPrice: "199.99",
        platform: "Steam",
        category: "game",
        genre: "Action",
        imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225",
        rating: "4.8",
        reviewCount: 2847,
        inStock: true,
        gameKey: "CYBR-2077-XXXX-YYYY",
        requirements: JSON.stringify({
          minimum: {
            os: "Windows 10 64-bit",
            processor: "Intel Core i5-3570K / AMD FX-8310",
            memory: "8 GB RAM",
            graphics: "NVIDIA GTX 780 / AMD Radeon RX 470"
          }
        }),
        features: ["Single-player", "RPG", "Open World", "Cyberpunk"]
      },
      {
        id: "roblox-gift-card-10",
        title: "Roblox Gift Card 10$",
        description: "Karta podarunkowa Roblox o wartości 10 dolarów. Idealny prezent dla każdego gracza Roblox!",
        price: "39.99",
        originalPrice: null,
        platform: "Roblox",
        category: "gift_card",
        genre: null,
        imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225",
        rating: "5.0",
        reviewCount: 1523,
        inStock: true,
        gameKey: "RBLX-10-ABCD-EFGH",
        requirements: null,
        features: ["Digital Delivery", "No Expiry", "Global"]
      },
      {
        id: "gta-v",
        title: "Grand Theft Auto V",
        description: "Gdy młody oszust, emerytowany bandzior i przestępca pokręcone sposoby na szybki zarobek, ich drogi się przecinają, muszą dokonać serii niebezpiecznych napadów.",
        price: "79.99",
        originalPrice: null,
        platform: "Steam",
        category: "game",
        genre: "Action",
        imageUrl: "https://images.unsplash.com/photo-1560253023-3ec5d502959f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225",
        rating: "4.9",
        reviewCount: 5420,
        inStock: true,
        gameKey: "GTAV-XXXX-YYYY-ZZZZ",
        requirements: JSON.stringify({
          minimum: {
            os: "Windows 8.1 64 Bit",
            processor: "Intel Core 2 Quad CPU Q6600 @ 2.40GHz",
            memory: "4 GB RAM",
            graphics: "NVIDIA 9800 GT 1GB / AMD HD 4870 1GB"
          }
        }),
        features: ["Multiplayer", "Open World", "Crime", "Action"]
      },
      {
        id: "minecraft-java",
        title: "Minecraft Java Edition",
        description: "Minecraft to gra typu sandbox, w której gracze mogą budować z różnych bloków w świecie 3D.",
        price: "99.99",
        originalPrice: null,
        platform: "Java",
        category: "game",
        genre: "Simulation",
        imageUrl: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225",
        rating: "4.7",
        reviewCount: 12890,
        inStock: true,
        gameKey: "MCJV-XXXX-YYYY-ZZZZ",
        requirements: JSON.stringify({
          minimum: {
            os: "Windows 7",
            processor: "Intel Core i3-3210 3.2 GHz",
            memory: "4 GB RAM",
            graphics: "Intel HD Graphics 4000"
          }
        }),
        features: ["Multiplayer", "Creative", "Survival", "Modding"]
      },
      {
        id: "steam-wallet-50",
        title: "Steam Wallet 50 zł",
        description: "Doładowanie portfela Steam o wartości 50 złotych. Kup gry, DLC i inne treści w sklepie Steam.",
        price: "50.00",
        originalPrice: null,
        platform: "Steam",
        category: "gift_card",
        genre: null,
        imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225",
        rating: "5.0",
        reviewCount: 3421,
        inStock: true,
        gameKey: "STM-50PLN-XXXX-YYYY",
        requirements: null,
        features: ["Instant Delivery", "No Expiry", "Steam Platform"]
      },
      {
        id: "valorant-points-1000",
        title: "Valorant Points 1000",
        description: "1000 Valorant Points do wykorzystania w grze Valorant. Kup skiny, agentów i inne przedmioty kosmetyczne.",
        price: "29.99",
        originalPrice: null,
        platform: "Riot",
        category: "gift_card",
        genre: null,
        imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=225",
        rating: "4.6",
        reviewCount: 892,
        inStock: true,
        gameKey: "VAL-1000VP-XXXX-YYYY",
        requirements: null,
        features: ["In-game Currency", "Instant Delivery", "Riot Games"]
      }
    ];

    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, stripeCustomerId: null };
    this.users.set(id, user);
    return user;
  }

  async updateUserStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    
    const updatedUser = { ...user, stripeCustomerId };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  // Products
  async getProducts(filters?: {
    platform?: string;
    category?: string;
    genre?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
  }): Promise<Product[]> {
    let products = Array.from(this.products.values());

    if (filters) {
      if (filters.platform) {
        products = products.filter(p => p.platform.toLowerCase() === filters.platform!.toLowerCase());
      }
      if (filters.category) {
        products = products.filter(p => p.category === filters.category);
      }
      if (filters.genre) {
        products = products.filter(p => p.genre?.toLowerCase() === filters.genre!.toLowerCase());
      }
      if (filters.minPrice !== undefined) {
        products = products.filter(p => parseFloat(p.price) >= filters.minPrice!);
      }
      if (filters.maxPrice !== undefined) {
        products = products.filter(p => parseFloat(p.price) <= filters.maxPrice!);
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        products = products.filter(p => 
          p.title.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower)
        );
      }
    }

    return products;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id,
      originalPrice: insertProduct.originalPrice || null,
      rating: insertProduct.rating || null,
      reviewCount: insertProduct.reviewCount || 0,
      inStock: insertProduct.inStock ?? true,
      gameKey: insertProduct.gameKey || null,
      requirements: insertProduct.requirements || null,
      features: insertProduct.features || null,
      genre: insertProduct.genre || null
    };
    this.products.set(id, product);
    return product;
  }

  // Orders
  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = { 
      ...insertOrder, 
      id, 
      status: insertOrder.status || "pending",
      userId: insertOrder.userId || null,
      paymentIntentId: insertOrder.paymentIntentId || null,
      createdAt: new Date() 
    };
    this.orders.set(id, order);
    return order;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async updateOrderStatus(id: string, status: string, paymentIntentId?: string): Promise<Order> {
    const order = this.orders.get(id);
    if (!order) throw new Error("Order not found");
    
    const updatedOrder = { ...order, status, paymentIntentId: paymentIntentId || order.paymentIntentId };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.userId === userId);
  }

  // Order Items
  async createOrderItem(insertOrderItem: InsertOrderItem): Promise<OrderItem> {
    const id = randomUUID();
    const orderItem: OrderItem = { 
      ...insertOrderItem, 
      id,
      gameKey: insertOrderItem.gameKey || null,
      productId: insertOrderItem.productId || null,
      quantity: insertOrderItem.quantity || 1,
      orderId: insertOrderItem.orderId || null
    };
    this.orderItems.set(id, orderItem);
    return orderItem;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(item => item.orderId === orderId);
  }

  // Cart
  async getCartItems(sessionId: string): Promise<(CartItem & { product: Product })[]> {
    const items = Array.from(this.cartItems.values()).filter(item => item.sessionId === sessionId);
    return items.map(item => {
      const product = this.products.get(item.productId!);
      if (!product) throw new Error("Product not found");
      return { ...item, product };
    });
  }

  async addToCart(insertCartItem: InsertCartItem): Promise<CartItem> {
    const id = randomUUID();
    const cartItem: CartItem = { 
      ...insertCartItem, 
      id,
      productId: insertCartItem.productId || null,
      quantity: insertCartItem.quantity || 1,
      createdAt: new Date() 
    };
    
    // Check if item already exists in cart
    const existingItem = Array.from(this.cartItems.values()).find(
      item => item.sessionId === insertCartItem.sessionId && item.productId === insertCartItem.productId
    );
    
    if (existingItem) {
      existingItem.quantity += (insertCartItem.quantity || 1);
      this.cartItems.set(existingItem.id, existingItem);
      return existingItem;
    }
    
    this.cartItems.set(id, cartItem);
    return cartItem;
  }

  async removeFromCart(sessionId: string, productId: string): Promise<void> {
    const item = Array.from(this.cartItems.entries()).find(
      ([_, item]) => item.sessionId === sessionId && item.productId === productId
    );
    
    if (item) {
      this.cartItems.delete(item[0]);
    }
  }

  async clearCart(sessionId: string): Promise<void> {
    const itemsToDelete = Array.from(this.cartItems.entries())
      .filter(([_, item]) => item.sessionId === sessionId)
      .map(([id, _]) => id);
    
    itemsToDelete.forEach(id => this.cartItems.delete(id));
  }
}

export const storage = new MemStorage();
