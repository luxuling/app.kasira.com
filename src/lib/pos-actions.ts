import { createClient } from '@/lib/supabase/client';
import {
  decimalInputToNumber,
  decimalToInput,
} from '@/lib/utils/number-formatter';
import type { Product } from '@/types/product';
import type {
  CartItem,
  POSCart,
  SaleFormData,
  SaleResult,
  SearchProductResponse,
} from '@/types/pos';
import { settingsActions } from './settings-actions';

export const posActions = {
  // Generate auto customer name with timestamp
  generateCustomerName(): string {
    const now = new Date();
    const timestamp =
      now.getFullYear().toString() +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0') +
      '-' +
      now.getHours().toString().padStart(2, '0') +
      now.getMinutes().toString().padStart(2, '0') +
      now.getSeconds().toString().padStart(2, '0');
    return `Customer-${timestamp}`;
  },

  // Generate sale number
  generateSaleNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const sequence = Math.floor(Math.random() * 9999) + 1;
    return `INV-${year}-${sequence.toString().padStart(4, '0')}`;
  },

  // Search products for POS
  async searchProducts(query: string): Promise<SearchProductResponse> {
    try {
      const supabase = createClient();

      let queryBuilder = supabase
        .from('products')
        .select(
          `
          *,
          suppliers (
            id,
            name
          )
        `
        )
        .gt('current_stock', 0) // Only products with stock
        .order('name', { ascending: true })
        .limit(20);

      if (query && query.trim()) {
        const searchTerm = `%${query.trim()}%`;
        queryBuilder = queryBuilder.or(
          `name.ilike.${searchTerm},sku.ilike.${searchTerm}`
        );
      }

      const { data, error } = await queryBuilder;

      if (error) throw error;

      return {
        data: (data as Product[]) || [],
        error: null,
      };
    } catch (error) {
      console.error('Error searching products:', error);
      return {
        data: null,
        error,
      };
    }
  },

  // Stock validation
  validateStock(product: Product, requestedQuantity: number): boolean {
    return product.current_stock >= requestedQuantity;
  },

  // Calculate item subtotal
  calculateItemSubtotal(
    product: Product,
    quantity: number | string,
    discount: string
  ): number {
    const numericQuantity =
      typeof quantity === 'string' ? decimalInputToNumber(quantity) : quantity;
    const discountAmount = decimalInputToNumber(discount);
    return product.sell_price * numericQuantity - discountAmount;
  },

  // Cart calculations with proper currency formatting
  calculateCartTotals(
    items: CartItem[],
    cartDiscount: string,
    taxRate: number
  ): {
    subtotal: number;
    tax: number;
    total: number;
  } {
    const discountAmount = decimalInputToNumber(cartDiscount);
    const subtotal =
      items.reduce((sum, item) => sum + item.subtotal, 0) - discountAmount;

    // Ensure subtotal doesn't go negative
    const finalSubtotal = Math.max(0, subtotal);
    const tax = finalSubtotal * taxRate;
    const total = finalSubtotal + tax;

    return { subtotal: finalSubtotal, tax, total };
  },

  // Add item to cart
  addToCart(
    product: Product,
    quantity: number,
    currentItems: CartItem[]
  ): CartItem[] {
    // Validate stock
    if (!this.validateStock(product, quantity)) {
      throw new Error(
        `Insufficient stock. Only ${product.current_stock} available`
      );
    }

    const existingItemIndex = currentItems.findIndex(
      (item) => item.id === product.id
    );

    if (existingItemIndex >= 0) {
      // Update existing item quantity
      const existingItem = currentItems[existingItemIndex];
      const existingQuantity =
        typeof existingItem.quantity === 'string'
          ? decimalInputToNumber(existingItem.quantity)
          : existingItem.quantity;
      const newQuantity = existingQuantity + quantity;

      // Validate stock for updated quantity
      if (!this.validateStock(product, newQuantity)) {
        throw new Error(
          `Insufficient stock. Only ${product.current_stock} available`
        );
      }

      const updatedItems = [...currentItems];
      updatedItems[existingItemIndex] = {
        ...existingItem,
        quantity: newQuantity,
        subtotal: this.calculateItemSubtotal(
          product,
          newQuantity,
          existingItem.item_discount
        ),
      };
      return updatedItems;
    } else {
      // Add new item
      const newItem: CartItem = {
        id: product.id,
        product,
        quantity,
        item_discount: '0',
        subtotal: this.calculateItemSubtotal(product, quantity, '0'),
      };
      return [...currentItems, newItem];
    }
  },

  // Update cart item
  updateCartItem(
    itemId: string,
    field: 'quantity' | 'item_discount',
    value: string | number,
    currentItems: CartItem[]
  ): CartItem[] {
    const itemIndex = currentItems.findIndex((item) => item.id === itemId);
    if (itemIndex === -1) return currentItems;

    const item = currentItems[itemIndex];
    const updatedItems = [...currentItems];

    if (field === 'quantity') {
      let newQuantity: number | string;

      if (typeof value === 'string') {
        if (value === '') {
          newQuantity = value;
        } else {
          newQuantity = decimalInputToNumber(value);
        }
      } else {
        newQuantity = value;
      }

      if (typeof newQuantity === 'number') {
        if (newQuantity < 1) {
          throw new Error('Quantity must be at least 1');
        }

        if (!this.validateStock(item.product, newQuantity)) {
          throw new Error(
            `Insufficient stock. Only ${item.product.current_stock} available`
          );
        }
      }

      updatedItems[itemIndex] = {
        ...item,
        quantity: newQuantity,
        subtotal: this.calculateItemSubtotal(
          item.product,
          newQuantity,
          item.item_discount
        ),
      };
    } else if (field === 'item_discount') {
      const discountString =
        typeof value === 'string' ? value : decimalToInput(value);
      updatedItems[itemIndex] = {
        ...item,
        item_discount: discountString,
        subtotal: this.calculateItemSubtotal(
          item.product,
          item.quantity,
          discountString
        ),
      };
    }

    return updatedItems;
  },

  // Remove item from cart
  removeFromCart(itemId: string, currentItems: CartItem[]): CartItem[] {
    return currentItems.filter((item) => item.id !== itemId);
  },

  // Complete sale transaction
  async completeSale(
    saleData: SaleFormData,
    cart: POSCart
  ): Promise<SaleResult> {
    try {
      const supabase = createClient();
      const saleNumber = this.generateSaleNumber();
      const paymentReceived = decimalInputToNumber(saleData.payment_received);

      // Validate payment amount
      if (paymentReceived < cart.total) {
        return {
          success: false,
          error: 'Payment amount must be greater than or equal to total',
        };
      }

      // Get current user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) {
        return {
          success: false,
          error: 'User not authenticated',
        };
      }

      // Create sales record
      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .insert([
          {
            sale_number: saleNumber,
            customer_name: saleData.customer_name,
            subtotal: cart.subtotal,
            tax: cart.tax,
            tax_rate: cart.tax_rate,
            discount: decimalInputToNumber(cart.cart_discount),
            total: cart.total,
            payment_method: saleData.payment_method,
            payment_received: paymentReceived,
            change_amount: paymentReceived - cart.total,
            status: 'completed',
            cashier_id: user.id,
          },
        ])
        .select()
        .single();

      if (saleError) throw saleError;

      // Create sale items
      const saleItems = cart.items.map((item) => ({
        sale_id: sale.id,
        product_id: item.product.id,
        product_name: item.product.name,
        sku: item.product.sku,
        quantity: item.quantity,
        unit_price: item.product.sell_price,
        discount: decimalInputToNumber(item.item_discount),
        subtotal: item.subtotal,
      }));

      const { error: itemsError } = await supabase
        .from('sale_items')
        .insert(saleItems);

      if (itemsError) throw itemsError;

      return {
        success: true,
        sale_number: saleNumber,
      };
    } catch (error) {
      console.error('Error completing sale:', error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  },

  // Create initial cart
  async createInitialCart(): Promise<POSCart> {
    const { data } = await settingsActions.getTaxRate();
    return {
      items: [],
      subtotal: 0,
      tax_rate: data,
      tax: 0,
      cart_discount: '0',
      total: 0,
    };
  },

  async getNewestProducts(): Promise<Product[]> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error fetching newest products:', error);
      throw new Error(error.message);
    }

    return data ?? [];
  },
};
