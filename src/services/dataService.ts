import { Company, Product, Category, Ad, User, Transaction, SubscriptionPlan } from '../types';
import mockData from '../../__mocks__/data.json';

class DataService {
  private data = mockData;

  // Companies
  async getCompanies(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    location?: string;
  }): Promise<{ data: Company[]; total: number; hasMore: boolean }> {
    await this.delay(500); // Simulate network delay
    
    let companies = [...this.data.companies] as Company[];
    
    // Filter by category
    if (params?.category) {
      companies = companies.filter(company => 
        company.category.toLowerCase() === params.category?.toLowerCase()
      );
    }
    
    // Filter by search
    if (params?.search) {
      const searchTerm = params.search.toLowerCase();
      companies = companies.filter(company =>
        company.name.toLowerCase().includes(searchTerm) ||
        company.description.toLowerCase().includes(searchTerm) ||
        company.category.toLowerCase().includes(searchTerm)
      );
    }
    
    // Filter by location
    if (params?.location) {
      companies = companies.filter(company =>
        company.location.toLowerCase().includes(params.location!.toLowerCase())
      );
    }
    
    // Pagination
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedCompanies = companies.slice(startIndex, endIndex);
    
    return {
      data: paginatedCompanies,
      total: companies.length,
      hasMore: endIndex < companies.length,
    };
  }

  async getCompanyById(id: string): Promise<Company | null> {
    await this.delay(300);
    return this.data.companies.find(company => company.id === id) as Company || null;
  }

  // Products
  async getProductById(id: string): Promise<Product | null> {
    await this.delay(300);
    
    for (const company of this.data.companies) {
      const product = company.products.find(p => p.id === id);
      if (product) {
        return product as Product;
      }
    }
    return null;
  }

  async getProductsByCompany(companyId: string): Promise<Product[]> {
    await this.delay(300);
    const company = await this.getCompanyById(companyId);
    return company?.products || [];
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    await this.delay(200);
    return this.data.categories as Category[];
  }

  // Ads
  async getActiveAds(): Promise<Ad[]> {
    await this.delay(200);
    return this.data.ads.filter(ad => ad.active) as Ad[];
  }

  // Users
  async getUserById(id: string): Promise<User | null> {
    await this.delay(300);
    return this.data.users.find(user => user.id === id) as User || null;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    await this.delay(500);
    const userIndex = this.data.users.findIndex(user => user.id === id);
    if (userIndex !== -1) {
      this.data.users[userIndex] = { ...this.data.users[userIndex], ...updates } as any;
      return this.data.users[userIndex] as User;
    }
    return null;
  }

  // Transactions
  async getTransactionsByUser(userId: string): Promise<Transaction[]> {
    await this.delay(300);
    return this.data.transactions.filter(tx => tx.userId === userId) as Transaction[];
  }

  async createTransaction(transaction: Omit<Transaction, 'id' | 'date'>): Promise<Transaction> {
    await this.delay(500);
    const newTransaction: Transaction = {
      ...transaction,
      id: `tx_${Date.now()}`,
      date: new Date().toISOString(),
    };
    this.data.transactions.push(newTransaction as any);
    return newTransaction;
  }

  // Wallet
  async getWalletBalance(userId: string): Promise<number> {
    await this.delay(200);
    const user = await this.getUserById(userId);
    return user?.walletBalance || 0;
  }

  async updateWalletBalance(userId: string, amount: number): Promise<number> {
    await this.delay(500);
    const user = await this.getUserById(userId);
    if (user) {
      const newBalance = user.walletBalance + amount;
      await this.updateUser(userId, { walletBalance: newBalance });
      return newBalance;
    }
    throw new Error('User not found');
  }

  // Subscription
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    await this.delay(200);
    return this.data.subscriptionPlans as SubscriptionPlan[];
  }

  async subscribe(userId: string, planId: string): Promise<{ success: boolean; expiry: string }> {
    await this.delay(1000);
    const plan = this.data.subscriptionPlans.find(p => p.id === planId);
    if (!plan) {
      throw new Error('Plan not found');
    }

    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 1); // 1 year subscription
    
    await this.updateUser(userId, {
      isSubscribed: true,
      subscriptionExpiry: expiry.toISOString(),
    });

    return {
      success: true,
      expiry: expiry.toISOString(),
    };
  }

  // Fuel tracking
  async recordFuelConsumption(userId: string, liters: number, stationId: string): Promise<{
    discount: number;
    bonus: number;
    amountDue: number;
  }> {
    await this.delay(500);
    
    // Mock calculation
    const basePrice = 1.2; // BIM per liter
    const discount = liters > 40 ? 0.1 : 0.05; // 10% discount for >40L, 5% otherwise
    const bonus = liters * 0.02; // 2% bonus in BIM
    const amountDue = liters * basePrice * (1 - discount);
    
    // Add bonus to wallet
    await this.updateWalletBalance(userId, bonus);
    
    // Create transaction
    await this.createTransaction({
      userId,
      type: 'bonus',
      amount: bonus,
      description: `Bonus carburant - ${liters}L`,
      status: 'completed',
    });
    
    return {
      discount,
      bonus,
      amountDue,
    };
  }

  // Authentication (mock)
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    await this.delay(1000);
    
    // Mock authentication
    if (email === 'sam.smith@example.com' && password === 'password') {
      const user = this.data.users[0] as User;
      return {
        user,
        token: 'mock_jwt_token_' + Date.now(),
      };
    }
    
    throw new Error('Invalid credentials');
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }): Promise<{ user: User; token: string }> {
    await this.delay(1000);
    
    // Check if user already exists
    const existingUser = this.data.users.find(user => user.email === userData.email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    
    const newUser: User = {
      id: `user_${Date.now()}`,
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      isSubscribed: false,
      walletBalance: 0,
      currency: 'BIM',
    };
    
    this.data.users.push(newUser as any);
    
    return {
      user: newUser,
      token: 'mock_jwt_token_' + Date.now(),
    };
  }

  // Utility method to simulate network delay
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const dataService = new DataService();