import { createClient } from '@/lib/supabase/client';
import type {
  Sale,
  TransactionListFilters,
  TransactionResponse,
  TransactionDetailResponse,
} from '@/types/transaction';

export const transactionActions = {
  async fetchTransactions(
    filters?: TransactionListFilters
  ): Promise<TransactionResponse> {
    try {
      const supabase = createClient();

      const page = filters?.page || 1;
      const perPage = filters?.per_page || 10;
      const offset = (page - 1) * perPage;

      let countQuery = supabase
        .from('sales')
        .select('*', { count: 'exact', head: true });

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        countQuery = countQuery.or(
          `sale_number.ilike.${searchTerm},customer_name.ilike.${searchTerm}`
        );
      }

      if (filters?.status && filters.status !== 'all') {
        countQuery = countQuery.eq('status', filters.status);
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
        .from('sales')
        .select(
          `
          *,
          sale_items(count)
        `
        )
        .order('created_at', { ascending: false })
        .range(offset, offset + perPage - 1);

      if (filters?.search) {
        const searchTerm = `%${filters.search.trim()}%`;
        query = query.or(
          `sale_number.ilike.${searchTerm},customer_name.ilike.${searchTerm}`
        );
      }

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }

      if (filters?.date_from) {
        query = query.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        query = query.lte('created_at', filters.date_to);
      }

      const { data, error } = await query;

      if (error) throw error;

      const sales =
        data?.map((sale: Sale & { sale_items: Array<{ count?: number }> }) => ({
          ...sale,
          items_count: sale.sale_items[0]?.count || 0,
        })) || [];

      const totalPages = Math.ceil((totalCount || 0) / perPage);

      return {
        data: sales,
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
      console.error('Error fetching transactions:', error);
      return {
        data: null,
        pagination: null,
        error,
      };
    }
  },

  async fetchTransaction(id: string): Promise<TransactionDetailResponse> {
    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('sales')
        .select(
          `
          *,
          sale_items (*)
        `
        )
        .eq('id', id)
        .single();

      if (error) throw error;

      return {
        data: data as TransactionDetailResponse['data'],
        error: null,
      };
    } catch (error) {
      console.error('Error fetching transaction:', error);
      return {
        data: null,
        error,
      };
    }
  },

  getStatusVariant(
    status: string
  ): 'default' | 'destructive' | 'secondary' | 'outline' {
    switch (status) {
      case 'completed':
        return 'default';
      case 'void':
        return 'destructive';
      case 'refunded':
        return 'secondary';
      default:
        return 'outline';
    }
  },

  getStatusLabel(status: string): string {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'void':
        return 'Void';
      case 'refunded':
        return 'Refunded';
      default:
        return status;
    }
  },
};
