'use client';

import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  formatValue?: 'currency' | 'number';
  className?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  formatValue = 'number',
  className,
}: StatsCardProps) {
  const displayValue =
    formatValue === 'currency'
      ? formatCurrency(Number(value))
      : value.toLocaleString();

  return (
    <Card className={className}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold">{displayValue}</p>
          </div>
          <div className="bg-muted rounded-full p-3">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        {trend !== undefined && (
          <div className="mt-2 flex items-center gap-1">
            {trend > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : trend < 0 ? (
              <TrendingDown className="h-4 w-4 text-red-600" />
            ) : null}
            <span
              className={cn(
                'text-sm font-medium',
                trend > 0
                  ? 'text-green-600'
                  : trend < 0
                    ? 'text-red-600'
                    : 'text-muted-foreground'
              )}
            >
              {trend > 0 ? '+' : ''}
              {trend.toFixed(1)}%
            </span>
            <span className="text-muted-foreground text-sm">
              vs previous period
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
