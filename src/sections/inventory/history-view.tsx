'use client'

import * as React from 'react'
import Link from 'next/link'
import { inventoryActions } from '@/lib/inventory-actions'
import { routes } from '@/lib/routes'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageContainer, PageHeader, PageTitle, PageContent } from '@/components/ui/page-container'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
  ChevronRight,
  Package
} from 'lucide-react'
import { toast } from 'sonner'
import type { StockHistory, StockHistoryResponse } from '@/types/inventory'
import { DateTimeDisplay } from '@/components/ui/date-time-display'

interface StockHistoryViewProps {
  productId: string
}

export default function StockHistoryView({ productId }: StockHistoryViewProps) {
  const [stockHistory, setStockHistory] = React.useState<StockHistory[]>([])
  const [pagination, setPagination] = React.useState<StockHistoryResponse['pagination'] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [currentPage, setCurrentPage] = React.useState(1)

  const fetchStockHistory = React.useCallback(async (page?: number) => {
    try {
      setLoading(true)
      const pageNum = page || currentPage

      const { data, pagination: pagData, error } = await inventoryActions.fetchStockHistory(productId, {
        page: pageNum,
        per_page: 10
      })

      if (error) throw error
      setStockHistory(data || [])
      setPagination(pagData)

      if (page !== undefined) {
        setCurrentPage(pageNum)
      }
    } catch (error) {
      toast.error('Failed to load stock history', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setLoading(false)
    }
  }, [productId, currentPage])

  React.useEffect(() => {
    fetchStockHistory()
  }, [fetchStockHistory])

  const getMovementBadge = (previousStock: number, newStock: number) => {
    if (newStock > previousStock) {
      return (
        <Badge variant="default" className="gap-1">
          <TrendingUp className="h-3 w-3" />
          Stock In
        </Badge>
      )
    }

    return (
      <Badge variant="secondary" className="gap-1">
        <TrendingDown className="h-3 w-3" />
        Stock Out
      </Badge>
    )
  }

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={routes.inventory.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <PageTitle description="Complete stock movement history for this product">
              Stock History
            </PageTitle>
          </div>
        </div>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Stock Movement Timeline</CardTitle>
                <CardDescription>
                  All stock adjustments and movements for this product
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Movement Type</TableHead>
                    <TableHead>Previous Stock</TableHead>
                    <TableHead>New Stock</TableHead>
                    <TableHead>Change</TableHead>
                    <TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">
                        Loading stock history...
                      </TableCell>
                    </TableRow>
                  ) : stockHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">
                        No stock movements recorded yet for this product.
                      </TableCell>
                    </TableRow>
                  ) : (
                    stockHistory.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <DateTimeDisplay date={record.created_at} />
                          {/* <div className="flex items-center gap-2"> */}
                          {/*
                        <Calendar className="h-4 w-4 text-muted-foreground" /> */}
                          {/* <div> */}
                          {/* <div className="font-medium"> */}
                          {/* {record.created_at} */}
                          {/* </div> */}
                          {/* </div> */}
                          {/*
                      </div> */}
                        </TableCell>
                        <TableCell>
                          {getMovementBadge(record.quantity_before, record.quantity_after)}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {record.quantity_before}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {record.quantity_after}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {record.quantity_change}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <p className="text-sm">{record.stock_adjustments?.reason}</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {pagination && pagination.total > 0 && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {((pagination.currentPage - 1) * pagination.perPage) + 1} to{' '}
                  {Math.min(pagination.currentPage * pagination.perPage, pagination.total)} of{' '}
                  {pagination.total} records
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => fetchStockHistory(currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <div className="text-sm">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => fetchStockHistory(currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            <Separator className="my-6" />

            <div className="text-center space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">
                  <strong>Important:</strong> All stock adjustments are permanent records that cannot be
                  modified or deleted. This ensures complete audit trail and compliance.
                </p>
              </div>

              <div className="flex gap-3 justify-center">
                <Button variant="outline" asChild>
                  <Link href={routes.inventory.list}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Inventory
                  </Link>
                </Button>
                <Button asChild>
                  <Link href={routes.inventory.adjustment}>
                    Create New Adjustment
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </PageContent>
    </PageContainer>
  )
}
