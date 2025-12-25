import type { Product } from './product';

// Re-export Product for convenience
export type { Product };

export interface CartItem {
  id: string; // product_id as unique identifier
  product: Product;
  quantity: number;
  item_discount: string; // Use string for input format
  subtotal: number;
}

export interface POSCart {
  items: CartItem[];
  subtotal: number;
  tax_rate: number; // Fixed 0.11 (11%)
  tax: number;
  cart_discount: string;
  total: number;
}

export interface SaleFormData {
  customer_name: string;
  payment_method: 'cash';
  payment_received: string; // Input format
}

export interface POSState {
  cart: POSCart;
  customer_name: string;
  payment_received: string;
}

export interface SaleResult {
  success: boolean;
  sale_number?: string;
  error?: string;
}

export interface SearchProductResponse {
  data: Product[] | null;
  error: unknown;
}
