import { createClient } from '@/lib/supabase/client';
import type {
  DashboardFilters,
  DashboardStatsResponse,
  SalesPerformanceData,
  SalesPerformanceResponse,
  DateRange,
} from '@/types/dashboard';
import type { Product } from '@/types/product';
import { dateTimeUtils } from '@/lib/utils/time';
import {
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  subDays,
} from 'date-fns';

const calculatePreviousPeriod = (
  dateFrom: Date,
  dateTo: Date
): { from: Date; to: Date } => {
  const duration = dateTo.getTime() - dateFrom.getTime();
  const prevFrom = new Date(dateFrom.getTime() - duration);
  const prevTo = new Date(dateTo.getTime() - duration);
  return { from: prevFrom, to: prevTo };
};

export const dashboardActions = {
  async fetchDashboardStats(
    filters: DashboardFilters
  ): Promise<DashboardStatsResponse> {
    try {
      const supabase = createClient();

      const dateFrom = new Date(filters.date_from);
      const dateTo = new Date(filters.date_to);
      const { from: prevFrom, to: prevTo } = calculatePreviousPeriod(
        dateFrom,
        dateTo
      );

      const [
        { data: currentSales },
        { data: previousSales },
        { count: productsCount },
        { data: lowStockCountData, error: lowStockCountError },
      ] = await Promise.all([
        supabase
          .from('sales')
          .select('total')
          .eq('status', 'completed')
          .gte('created_at', dateTimeUtils.formatISO(dateFrom))
          .lte('created_at', dateTimeUtils.formatISO(dateTo)),

        supabase
          .from('sales')
          .select('total')
          .eq('status', 'completed')
          .gte('created_at', dateTimeUtils.formatISO(prevFrom))
          .lte('created_at', dateTimeUtils.formatISO(prevTo)),

        supabase.from('products').select('*', { count: 'exact', head: true }),

        supabase.rpc('get_low_stock_count_for_dashboard'),
      ]);

      if (lowStockCountError) throw lowStockCountError;

      const lowStockCount = lowStockCountData as number;

      const currentTotalSales =
        (currentSales || []).reduce((sum, sale) => sum + sale.total, 0) || 0;
      const previousTotalSales =
        (previousSales || []).reduce((sum, sale) => sum + sale.total, 0) || 0;

      const totalSalesTrend =
        previousTotalSales > 0
          ? ((currentTotalSales - previousTotalSales) / previousTotalSales) *
            100
          : 0;

      const currentSalesCount = currentSales?.length || 0;
      const previousSalesCount = previousSales?.length || 0;

      const salesCountTrend =
        previousSalesCount > 0
          ? ((currentSalesCount - previousSalesCount) / previousSalesCount) *
            100
          : 0;

      return {
        data: {
          totalSales: currentTotalSales,
          salesCount: currentSalesCount,
          totalProducts: productsCount || 0,
          lowStockCount,
          totalSalesTrend,
          salesCountTrend,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async fetchSalesPerformance(
    filters: DashboardFilters
  ): Promise<SalesPerformanceResponse> {
    try {
      const supabase = createClient();
      const dateFrom = new Date(filters.date_from);
      const dateTo = new Date(filters.date_to);

      const { data, error } = await supabase
        .from('sales')
        .select('created_at,total')
        .eq('status', 'completed')
        .gte('created_at', dateTimeUtils.formatISO(dateFrom))
        .lte('created_at', dateTimeUtils.formatISO(dateTo))
        .order('created_at', { ascending: true });

      if (error) throw error;

      const dailySales = new Map<string, { total: number; count: number }>();

      data?.forEach((sale) => {
        const dateKey = dateTimeUtils.formatDate(sale.created_at);
        const existing = dailySales.get(dateKey) || { total: 0, count: 0 };
        dailySales.set(dateKey, {
          total: existing.total + sale.total,
          count: existing.count + 1,
        });
      });

      const salesData: SalesPerformanceData[] = Array.from(
        dailySales.entries()
      ).map(([date, values]) => ({
        date,
        total: values.total,
        count: values.count,
      }));

      return {
        data: salesData,
        error: null,
      };
    } catch (error) {
      console.error('Error fetching sales performance:', error);
      return {
        data: null,
        error,
      };
    }
  },

  async fetchLowStockProducts(): Promise<Product[]> {
    try {
      const supabase = createClient();

      const { data, error } = await supabase.rpc(
        'get_low_stock_products_for_dashboard'
      );

      if (error) throw error;

      const products = (data || []).map((row: any) => ({
        id: row.id,
        supplier_id: row.supplier_id,
        name: row.name,
        sku: row.sku,
        description: null,
        buy_price: 0,
        sell_price: 0,
        current_stock: row.current_stock,
        min_stock_level: row.min_stock_level,
        created_at: '',
        updated_at: '',
        suppliers: row.supplier_id
          ? {
              id: row.supplier_id,
              name: row.supplier_name,
              contact_person: null,
              email: null,
              phone: null,
            }
          : undefined,
      }));

      return products as Product[];
    } catch (error) {
      console.error('Error fetching low stock products:', error);
      return [];
    }
  },

  getDateRangeForPeriod(period: DashboardFilters['period']): DateRange {
    const now = new Date();

    switch (period) {
      case '7d':
        return { from: subDays(now, 7), to: now };
      case '30d':
        return { from: subDays(now, 30), to: now };
      case 'thisMonth':
        return { from: startOfMonth(now), to: endOfMonth(now) };
      case 'thisYear':
        return { from: startOfYear(now), to: endOfYear(now) };
      case 'custom':
        return { from: undefined, to: undefined };
    }
  },
};
