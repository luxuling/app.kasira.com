export interface DashboardStats {
  totalSales: number;
  salesCount: number;
  totalProducts: number;
  lowStockCount: number;
  totalSalesTrend: number;
  salesCountTrend: number;
}

export interface SalesPerformanceData {
  date: string;
  total: number;
  count: number;
}

export interface DashboardFilters {
  date_from: string;
  date_to: string;
  period: '7d' | '30d' | 'thisMonth' | 'thisYear' | 'custom';
}

export interface DashboardStatsResponse {
  data: DashboardStats | null;
  error: unknown;
}

export interface SalesPerformanceResponse {
  data: SalesPerformanceData[] | null;
  error: unknown;
}

export type DateRange = {
  from: Date | undefined;
  to?: Date | undefined;
};
