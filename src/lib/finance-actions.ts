import { createClient } from '@/lib/supabase/client';
import type {
  CashIn,
  CashInWithSale,
  CashOut,
  CashOutWithAdjustment,
  CashInListFilters,
  CashOutListFilters,
  FinanceResponse,
  FinanceDetailResponse,
  ExpenseCategory,
  Expense,
  ExpenseWithCategory,
  ExpenseCategoryFormData,
  ExpenseFormData,
  ExpenseCategoryListFilters,
  ExpenseListFilters,
} from '@/types/finance';
import { decimalInputToNumber } from './utils/number-formatter';

type SaleItemWithBuyPrice = {
  id: string;
  product_id: string;
  product_name: string;
  sku: string | null;
  quantity: number;
  unit_price: number;
  discount: number;
  subtotal: number;
  products: {
    buy_price: number;
  } | null;
};

export const financeActions = {
  async fetchCashIn(
    filters?: CashInListFilters
  ): Promise<FinanceResponse<CashIn>> {
    try {
      const supabase = createClient();
      const page = filters?.page || 1;
      const perPage = filters?.per_page || 10;
      const offset = (page - 1) * perPage;

      let countQuery = supabase
        .from('cash_in')
        .select('*', { count: 'exact', head: true });

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        countQuery = countQuery.ilike('code', searchTerm);
      }

      if (filters?.date_from) {
        countQuery = countQuery.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        countQuery = countQuery.lte('created_at', filters.date_to);
      }

      const { count: totalCount, error: countError } = await countQuery;
      if (countError) throw countError;

      let query = supabase
        .from('cash_in')
        .select(
          `
          *,
          sales (
            id,
            sale_number,
            customer_name
          )
        `
        )
        .order('created_at', { ascending: false })
        .range(offset, offset + perPage - 1);

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        query = query.ilike('code', searchTerm);
      }

      if (filters?.date_from) {
        query = query.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        query = query.lte('created_at', filters.date_to);
      }

      const { data, error } = await query;
      if (error) throw error;

      const totalPages = Math.ceil((totalCount || 0) / perPage);

      return {
        data: (data as CashIn[]) || [],
        pagination: {
          currentPage: page,
          perPage: perPage,
          total: totalCount || 0,
          totalPages: totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error fetching cash in:', error);
      return {
        data: null,
        pagination: null,
        error,
      };
    }
  },

  async fetchCashInDetail(
    id: string
  ): Promise<FinanceDetailResponse<CashInWithSale>> {
    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('cash_in')
        .select(
          `
          *,
          sales (
            id,
            sale_number,
            customer_name,
            subtotal,
            tax,
            tax_rate,
            discount,
            total,
            payment_method,
            payment_received,
            change_amount,
            status,
            created_at
          )
        `
        )
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!data) {
        return { data: null, error: null };
      }

      const { data: saleItems, error: itemsError } = await supabase
        .from('sale_items')
        .select(
          `
          id,
          product_id,
          product_name,
          sku,
          quantity,
          unit_price,
          discount,
          subtotal,
          products (
            buy_price
          )
        `
        )
        .eq('sale_id', data.sale_id);

      if (itemsError) throw itemsError;

      const itemsWithProfit = (
        (saleItems as unknown as SaleItemWithBuyPrice[]) || []
      ).map((item) => {
        const buyPrice = item.products?.buy_price || 0;
        const revenue = item.unit_price * item.quantity - item.discount;
        const cost = buyPrice * item.quantity;
        const profit = revenue - cost;

        return {
          id: item.id,
          product_id: item.product_id,
          product_name: item.product_name,
          sku: item.sku,
          quantity: item.quantity,
          unit_price: item.unit_price,
          buy_price: buyPrice,
          discount: item.discount,
          subtotal: item.subtotal,
          item_profit: profit,
        };
      });

      return {
        data: {
          ...data,
          sale_items: itemsWithProfit,
        } as CashInWithSale,
        error: null,
      };
    } catch (error) {
      console.error('Error fetching cash in detail:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async fetchCashOut(
    filters?: CashOutListFilters
  ): Promise<FinanceResponse<CashOut>> {
    try {
      const supabase = createClient();
      const page = filters?.page || 1;
      const perPage = filters?.per_page || 10;
      const offset = (page - 1) * perPage;

      let countQuery = supabase
        .from('cash_out')
        .select('*', { count: 'exact', head: true });

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        countQuery = countQuery.ilike('code', searchTerm);
      }

      if (filters?.date_from) {
        countQuery = countQuery.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        countQuery = countQuery.lte('created_at', filters.date_to);
      }

      const { count: totalCount, error: countError } = await countQuery;
      if (countError) throw countError;

      let query = supabase
        .from('cash_out')
        .select(
          `
          *,
          stock_adjustments (
            id,
            reason,
            notes
          )
        `
        )
        .order('created_at', { ascending: false })
        .range(offset, offset + perPage - 1);

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        query = query.ilike('code', searchTerm);
      }

      if (filters?.date_from) {
        query = query.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        query = query.lte('created_at', filters.date_to);
      }

      const { data, error } = await query;
      if (error) throw error;

      const totalPages = Math.ceil((totalCount || 0) / perPage);

      return {
        data: (data as CashOut[]) || [],
        pagination: {
          currentPage: page,
          perPage: perPage,
          total: totalCount || 0,
          totalPages: totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error fetching cash out:', error);
      return {
        data: null,
        pagination: null,
        error,
      };
    }
  },

  async fetchCashOutDetail(
    id: string
  ): Promise<FinanceDetailResponse<CashOutWithAdjustment>> {
    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('cash_out')
        .select(
          `
          *,
          stock_adjustments (
            id,
            product_id,
            adjustment_type,
            quantity,
            reason,
            reference_no,
            notes,
            created_at
          )
        `
        )
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!data) {
        return { data: null, error: null };
      }

      const { data: product, error: productError } = await supabase
        .from('products')
        .select('id, name, sku, buy_price, sell_price')
        .eq('id', data.stock_adjustments?.product_id)
        .single();

      if (productError) throw productError;

      return {
        data: {
          ...data,
          products: product,
        } as CashOutWithAdjustment,
        error: null,
      };
    } catch (error) {
      console.error('Error fetching cash out detail:', error);
      return {
        data: null,
        error,
      };
    }
  },
};

export const expenseCategoryActions = {
  async fetchExpenseCategories(
    filters?: ExpenseCategoryListFilters
  ): Promise<FinanceResponse<ExpenseCategory>> {
    try {
      const supabase = createClient();
      const page = filters?.page || 1;
      const perPage = filters?.per_page || 10;
      const offset = (page - 1) * perPage;

      let countQuery = supabase
        .from('expense_categories')
        .select('*', { count: 'exact', head: true });

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        countQuery = countQuery.ilike('name', searchTerm);
      }

      const { count: totalCount, error: countError } = await countQuery;
      if (countError) throw countError;

      let query = supabase
        .from('expense_categories')
        .select('*')
        .order('name', { ascending: true })
        .range(offset, offset + perPage - 1);

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        query = query.ilike('name', searchTerm);
      }

      const { data, error } = await query;
      if (error) throw error;

      const totalPages = Math.ceil((totalCount || 0) / perPage);

      return {
        data: (data as ExpenseCategory[]) || [],
        pagination: {
          currentPage: page,
          perPage: perPage,
          total: totalCount || 0,
          totalPages: totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error fetching expense categories:', error);
      return {
        data: null,
        pagination: null,
        error,
      };
    }
  },

  async fetchExpenseCategory(
    id: string
  ): Promise<FinanceDetailResponse<ExpenseCategory>> {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('expense_categories')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      return {
        data: data as ExpenseCategory,
        error: null,
      };
    } catch (error) {
      console.error('Error fetching expense category:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async createExpenseCategory(
    data: ExpenseCategoryFormData
  ): Promise<FinanceDetailResponse<ExpenseCategory>> {
    try {
      const supabase = createClient();

      const categoryData = {
        name: data.name.trim(),
        description: data.description?.trim() || null,
      };

      const { data: result, error } = await supabase
        .from('expense_categories')
        .insert([categoryData])
        .select('*')
        .single();

      if (error) throw error;

      return {
        data: result as ExpenseCategory,
        error: null,
      };
    } catch (error) {
      console.error('Error creating expense category:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async updateExpenseCategory(
    id: string,
    data: ExpenseCategoryFormData
  ): Promise<FinanceDetailResponse<ExpenseCategory>> {
    try {
      const supabase = createClient();

      const categoryData = {
        name: data.name.trim(),
        description: data.description?.trim() || null,
      };

      const { data: result, error } = await supabase
        .from('expense_categories')
        .update(categoryData)
        .eq('id', id)
        .select('*')
        .single();

      if (error) throw error;

      return {
        data: result as ExpenseCategory,
        error: null,
      };
    } catch (error) {
      console.error('Error updating expense category:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async deleteExpenseCategory(id: string): Promise<{
    error: unknown;
    usageCount?: number;
  }> {
    try {
      const supabase = createClient();

      const { count, error: countError } = await supabase
        .from('expenses')
        .select('*', { count: 'exact', head: true })
        .eq('category_id', id);

      if (countError) throw countError;

      if (count && count > 0) {
        return {
          error: 'Cannot delete category with expenses',
          usageCount: count,
        };
      }

      const { error } = await supabase
        .from('expense_categories')
        .delete()
        .eq('id', id);

      if (error) throw error;

      return { error: null };
    } catch (error) {
      console.error('Error deleting expense category:', error);
      return { error };
    }
  },

  async isNameUnique(name: string, excludeId?: string): Promise<boolean> {
    try {
      const supabase = createClient();
      let query = supabase
        .from('expense_categories')
        .select('id')
        .eq('name', name.trim());

      if (excludeId) {
        query = query.neq('id', excludeId);
      }

      const { data, error } = await query.limit(1);

      if (error) throw error;

      return !data || data.length === 0;
    } catch (error) {
      console.error('Error checking category name uniqueness:', error);
      return false;
    }
  },
};

export const expenseActions = {
  async fetchExpenses(
    filters?: ExpenseListFilters
  ): Promise<FinanceResponse<Expense>> {
    try {
      const supabase = createClient();
      const page = filters?.page || 1;
      const perPage = filters?.per_page || 10;
      const offset = (page - 1) * perPage;

      let countQuery = supabase
        .from('expenses')
        .select('*', { count: 'exact', head: true });

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        countQuery = countQuery.ilike('code', searchTerm);
      }

      if (filters?.category_id) {
        countQuery = countQuery.eq('category_id', filters.category_id);
      }

      if (filters?.date_from) {
        countQuery = countQuery.gte('expense_date', filters.date_from);
      }

      if (filters?.date_to) {
        countQuery = countQuery.lte('expense_date', filters.date_to);
      }

      const { count: totalCount, error: countError } = await countQuery;
      if (countError) throw countError;

      let query = supabase
        .from('expenses')
        .select(
          `
          *,
          expense_categories (
            id,
            name,
            description
          )
        `
        )
        .order('expense_date', { ascending: false })
        .range(offset, offset + perPage - 1);

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        query = query.ilike('code', searchTerm);
      }

      if (filters?.category_id) {
        query = query.eq('category_id', filters.category_id);
      }

      if (filters?.date_from) {
        query = query.gte('expense_date', filters.date_from);
      }

      if (filters?.date_to) {
        query = query.lte('expense_date', filters.date_to);
      }

      const { data, error } = await query;
      if (error) throw error;

      const totalPages = Math.ceil((totalCount || 0) / perPage);

      return {
        data: (data as Expense[]) || [],
        pagination: {
          currentPage: page,
          perPage: perPage,
          total: totalCount || 0,
          totalPages: totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error fetching expenses:', error);
      return {
        data: null,
        pagination: null,
        error,
      };
    }
  },

  async fetchExpense(
    id: string
  ): Promise<FinanceDetailResponse<ExpenseWithCategory>> {
    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('expenses')
        .select(
          `
          *,
          expense_categories (
            id,
            name,
            description
          )
        `
        )
        .eq('id', id)
        .single();

      if (error) throw error;

      return {
        data: data as ExpenseWithCategory,
        error: null,
      };
    } catch (error) {
      console.error('Error fetching expense:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async createExpense(
    data: ExpenseFormData
  ): Promise<FinanceDetailResponse<ExpenseWithCategory>> {
    try {
      const supabase = createClient();

      const expenseDate = data.expense_date;
      const now = new Date();

      if (expenseDate > now) {
        return {
          data: null,
          error: 'Expense date cannot be in the future',
        };
      }

      const expenseData = {
        category_id: data.category_id,
        amount: decimalInputToNumber(data.amount),
        notes: data.notes?.trim() || null,
        expense_date: expenseDate.toISOString(),
      };

      const { data: result, error } = await supabase
        .from('expenses')
        .insert([expenseData])
        .select(
          `
          *,
          expense_categories (
            id,
            name,
            description
          )
        `
        )
        .single();

      if (error) throw error;

      return {
        data: result as ExpenseWithCategory,
        error: null,
      };
    } catch (error) {
      console.error('Error creating expense:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async updateExpense(
    id: string,
    data: ExpenseFormData
  ): Promise<FinanceDetailResponse<ExpenseWithCategory>> {
    try {
      const supabase = createClient();

      const expenseDate = data.expense_date;
      const now = new Date();

      if (expenseDate > now) {
        return {
          data: null,
          error: 'Expense date cannot be in the future',
        };
      }

      const expenseData = {
        category_id: data.category_id,
        amount: decimalInputToNumber(data.amount),
        notes: data.notes?.trim() || null,
        expense_date: expenseDate.toISOString(),
      };

      const { data: result, error } = await supabase
        .from('expenses')
        .update(expenseData)
        .eq('id', id)
        .select(
          `
          *,
          expense_categories (
            id,
            name,
            description
          )
        `
        )
        .single();

      if (error) throw error;

      return {
        data: result as ExpenseWithCategory,
        error: null,
      };
    } catch (error) {
      console.error('Error updating expense:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async deleteExpense(id: string): Promise<{ error: unknown }> {
    try {
      const supabase = createClient();

      const { error } = await supabase.from('expenses').delete().eq('id', id);

      if (error) throw error;

      return { error: null };
    } catch (error) {
      console.error('Error deleting expense:', error);
      return { error };
    }
  },
};
