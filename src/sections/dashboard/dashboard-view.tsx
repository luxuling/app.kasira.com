'use client';

import * as React from 'react';
import { dashboardActions } from '@/lib/dashboard-actions';
import { routes } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageContent,
} from '@/components/ui/page-container';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { StatsCard } from './stats-card';
import {
  DollarSign,
  ShoppingCart,
  Package,
  AlertTriangle,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import { dateTimeUtils } from '@/lib/utils/time';
import type {
  DashboardStats,
  DashboardFilters,
  DateRange,
  SalesPerformanceData,
} from '@/types/dashboard';
import type { Product } from '@/types/product';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { decimalToInput, inputToDecimal } from '@/lib/utils/number-formatter';

export default function DashboardView() {
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [salesData, setSalesData] = React.useState<SalesPerformanceData[]>([]);
  const [lowStockProducts, setLowStockProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [dateRange, setDateRange] = React.useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [period, setPeriod] = React.useState<DashboardFilters['period']>('30d');
  const [datePickerOpen, setDatePickerOpen] = React.useState(false);

  const defaultDateRange = React.useMemo(() => {
    return dashboardActions.getDateRangeForPeriod('30d');
  }, []);

  const loadDashboardData = React.useCallback(
    async (filters: DashboardFilters) => {
      try {
        setLoading(true);

        const [statsResult, salesResult, lowStockResult] = await Promise.all([
          dashboardActions.fetchDashboardStats(filters),
          dashboardActions.fetchSalesPerformance(filters),
          dashboardActions.fetchLowStockProducts(),
        ]);

        if (statsResult.error) throw statsResult.error;

        setStats(statsResult.data);
        setSalesData(salesResult.data || []);
        setLowStockProducts(lowStockResult.slice(0, 5));
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        toast.error('Failed to load dashboard data', {
          description: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        setLoading(false);
      }
    },
    []
  );

  React.useEffect(() => {
    const initialRange = defaultDateRange;
    setDateRange(initialRange);
    setPeriod('30d');

    if (initialRange.from && initialRange.to) {
      loadDashboardData({
        date_from: dateTimeUtils.formatISO(initialRange.from),
        date_to: dateTimeUtils.formatISO(initialRange.to),
        period: '30d',
      });
    }
  }, [defaultDateRange, loadDashboardData]);

  const selectPeriod = React.useCallback(
    (newPeriod: DashboardFilters['period']) => {
      const newRange = dashboardActions.getDateRangeForPeriod(newPeriod);
      setPeriod(newPeriod);
      setDateRange(newRange);

      if (newRange.from && newRange.to) {
        loadDashboardData({
          date_from: dateTimeUtils.formatISO(newRange.from),
          date_to: dateTimeUtils.formatISO(newRange.to),
          period: newPeriod,
        });
      }

      if (newPeriod !== 'custom') {
        setDatePickerOpen(false);
      }
    },
    [loadDashboardData]
  );

  const handleDateRangeSelect = React.useCallback(
    (range: DateRange | undefined) => {
      if (!range) {
        setDateRange({ from: undefined, to: undefined });
        return;
      }

      setDateRange({
        from: range.from || undefined,
        to: range.to || undefined,
      });

      if (range.from && range.to) {
        loadDashboardData({
          date_from: dateTimeUtils.formatISO(range.from),
          date_to: dateTimeUtils.formatISO(range.to),
          period: 'custom',
        });
        setDatePickerOpen(false);
      }
    },
    [loadDashboardData]
  );

  const getPeriodLabel = React.useCallback((): string => {
    if (period === 'custom' && dateRange.from && dateRange.to) {
      return `${dateTimeUtils.formatDate(dateRange.from)} - ${dateTimeUtils.formatDate(dateRange.to)}`;
    }
    switch (period) {
      case '7d':
        return 'Last 7 Days';
      case '30d':
        return 'Last 30 Days';
      case 'thisMonth':
        return 'This Month';
      case 'thisYear':
        return 'This Year';
      case 'custom':
        return 'Custom Range';
      default:
        return 'Last 30 Days';
    }
  }, [period, dateRange]);

  const getStockStatusBadge = React.useCallback((product: Product) => {
    if (product.current_stock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    }
    if (
      product.min_stock_level &&
      product.current_stock < product.min_stock_level
    ) {
      return <Badge variant="secondary">Low Stock</Badge>;
    }
    if (
      product.min_stock_level &&
      product.current_stock < product.min_stock_level * 1.5
    ) {
      return <Badge variant="default">Reorder Soon</Badge>;
    }
    return null;
  }, []);

  const chartData = React.useMemo(() => {
    return salesData.map((item) => ({
      date: new Date(item.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      total: item.total,
      count: item.count,
    }));
  }, [salesData]);

  const chartConfig: ChartConfig = {
    total: {
      label: 'Sales Amount',
      color: 'hsl(var(--primary))',
    },
    count: {
      label: 'Transactions',
      color: 'hsl(142 76% 36%)',
    },
  };

  const formatCurrencyShort = React.useCallback((value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(0);
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <PageHeader>
          <PageTitle description="Overview of your business metrics">
            Dashboard
          </PageTitle>
        </PageHeader>
        <PageContent>
          <div className="flex items-center justify-center py-12">
            <div className="border-primary h-8 w-8 animate-spin rounded-full border-b-2"></div>
          </div>
        </PageContent>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="Overview of your business metrics">
          Dashboard
        </PageTitle>
        <Button variant="outline" onClick={() => setDatePickerOpen(true)}>
          <CalendarIcon className="mr-2 h-4 w-4" />
          {getPeriodLabel()}
        </Button>
      </PageHeader>

      <PageContent>
        {/* Row 1: Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Sales"
            value={stats?.totalSales || 0}
            icon={DollarSign}
            trend={stats?.totalSalesTrend}
            formatValue="currency"
          />
          <StatsCard
            title="Transactions"
            value={stats?.salesCount || 0}
            icon={ShoppingCart}
            trend={stats?.salesCountTrend}
            formatValue="number"
          />
          <StatsCard
            title="Total Products"
            value={stats?.totalProducts || 0}
            icon={Package}
            formatValue="number"
          />
          <StatsCard
            title="Low Stock Items"
            value={stats?.lowStockCount || 0}
            icon={AlertTriangle}
            formatValue="number"
          />
        </div>

        {/* Row 2: Sales Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Performance</CardTitle>
            <CardDescription>
              Sales amount and transaction count over selected period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={chartConfig}
              className="max-h-96 min-h-[200px] w-full"
            >
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis
                  yAxisId="amount"
                  orientation="left"
                  tickFormatter={formatCurrencyShort}
                />
                <YAxis
                  yAxisId="count"
                  orientation="right"
                  tickFormatter={(value) => value.toString()}
                />
                <Tooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => {
                        const isCurrency = name
                          .toString()
                          .toLowerCase()
                          .includes('sale');
                        return (
                          <div className="grid grid-cols-2 gap-3 w-full">
                            <div>
                              <p>{name}</p>
                            </div>
                            <div className="text-right">
                              <p>
                                {isCurrency
                                  ? formatCurrency(Number(value))
                                  : inputToDecimal(String(value))}
                              </p>
                            </div>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <Legend />
                <Bar
                  yAxisId="amount"
                  dataKey="total"
                  fill="#FEB47B"
                  name="Sales Amount"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="count"
                  dataKey="count"
                  fill="#B35340"
                  name="Transactions"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Row 3: Low Stock Products */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Low Stock Alert</CardTitle>
                <CardDescription>
                  Products that need restocking (most critical first)
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href={routes.management.inventory.list}>View All</a>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <div className="text-muted-foreground py-8 text-center">
                All products are adequately stocked
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product Name</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead className="text-right">
                        Current Stock
                      </TableHead>
                      <TableHead className="text-right">
                        Min Stock Level
                      </TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lowStockProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">
                          {product.name}
                        </TableCell>
                        <TableCell>
                          {product.sku ? (
                            <Badge
                              variant="secondary"
                              className="font-mono text-xs"
                            >
                              {product.sku}
                            </Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {product.current_stock}
                        </TableCell>
                        <TableCell className="text-right">
                          {product.min_stock_level || '-'}
                        </TableCell>
                        <TableCell>{getStockStatusBadge(product)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </PageContent>

      {/* Date Range Picker Dialog */}
      <Dialog open={datePickerOpen} onOpenChange={setDatePickerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">Select Date Range</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={period === '7d' ? 'default' : 'outline'}
                onClick={() => selectPeriod('7d')}
              >
                Last 7 Days
              </Button>
              <Button
                variant={period === '30d' ? 'default' : 'outline'}
                onClick={() => selectPeriod('30d')}
              >
                Last 30 Days
              </Button>
              <Button
                variant={period === 'thisMonth' ? 'default' : 'outline'}
                onClick={() => selectPeriod('thisMonth')}
              >
                This Month
              </Button>
              <Button
                variant={period === 'thisYear' ? 'default' : 'outline'}
                onClick={() => selectPeriod('thisYear')}
              >
                This Year
              </Button>
              <Button
                variant={period === 'custom' ? 'default' : 'outline'}
                onClick={() => selectPeriod('custom')}
                className="col-span-2"
              >
                Custom Range
              </Button>
            </div>

            {period === 'custom' && (
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={handleDateRangeSelect}
                numberOfMonths={2}
                required={false}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
