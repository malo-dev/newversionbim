export interface Company {
  id: string;
  name: string;
  category: string;
  logo: string;
  rating: number;
  location: string;
  description: string;
  hours: string;
  phone: string;
  email: string;
  products: Product[];
}

export interface Product {
  id: string;
  title: string;
  description: string;
  priceBIM: number;
  images: string[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Ad {
  id: string;
  title: string;
  description: string;
  image: string;
  companyId: string;
  productId: string;
  active: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  address?: string;
  isSubscribed?: boolean;
  subscriptionExpiry?: string;
  subscriptionPlan?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'recharge' | 'payment' | 'transfer' | 'bonus';
  amount: number;
  description: string;
  date: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceBIM: number;
  priceUSD: number;
  duration: string;
  benefits: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface WalletState {
  balance: number;
  transactions: Transaction[];
  isLoading: boolean;
}

export interface PaymentRequest {
  amount: number;
  recipientId?: string;
  description?: string;
  method: 'qr' | 'transfer' | 'office';
}

export interface FuelRecord {
  id: string;
  userId: string;
  liters: number;
  stationId: string;
  date: string;
  calculation: {
    discount: number;
    bonus: number;
    amountDue: number;
  };
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  CompanyDetail: { companyId: string };
  ProductDetail: { productId: string; companyId: string };
  QRScanner: undefined;
  QRGenerator: { type?: 'payment' | 'receive'; amount?: number; recipient?: string };
  Profile: undefined;
  Wallet: undefined;
  Subscription: undefined;
  FuelTracker: undefined;
  Payments: undefined;
  Porte: undefined;
  Settings: undefined;
  Language: undefined;
  Theme: undefined;
  Help: undefined;
  Contact: undefined;
  About: undefined;
  Security: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Network: undefined;
  Categories: undefined;
  Wallet: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  Onboarding: undefined;
};