'use client'

import * as React from 'react'
import Link from 'next/link'
import { supplierActions } from '@/lib/supplier-actions'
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
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageContent,
} from '@/components/ui/page-container'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  MoreHorizontal,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { toast } from 'sonner'
import { useConfirm } from '@/components/ui/confirm-dialog'
import type { Supplier, SupplierListFilters, SupplierResponse } from '@/types/supplier'

export default function SuppliersView() {
  const { confirm } = useConfirm()
  const [suppliers, setSuppliers] = React.useState<Supplier[]>([])
  const [pagination, setPagination] = React.useState<SupplierResponse['pagination'] | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [filters, setFilters] = React.useState<SupplierListFilters>({
    search: '',
    page: 1,
    per_page: 10
  })
  const [currentPage, setCurrentPage] = React.useState(1)

  const fetchSuppliers = React.useCallback(async (page?: number) => {
    try {
      setLoading(true)
      const pageNum = page || filters.page || 1
      const updatedFilters = { ...filters, page: pageNum }
      
      const { data, pagination: pagData, error } = await supplierActions.fetchSuppliers(updatedFilters)

      if (error) throw error
      setSuppliers(data || [])
      setPagination(pagData)
      
      if (page !== undefined) {
        setFilters(prev => ({ ...prev, page }))
        setCurrentPage(pageNum)
      }
    } catch (error) {
      toast.error('Failed to load suppliers', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setLoading(false)
    }
  }, [filters])

  React.useEffect(() => {
    fetchSuppliers()
  }, [fetchSuppliers])

  const handleDelete = async (id: string, supplierName: string) => {
    const confirmed = await confirm({
      title: 'Delete Supplier?',
      description: `This will permanently delete "${supplierName}". This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'destructive',
    })

    if (!confirmed) return

    try {
      const { error } = await supplierActions.deleteSupplier(id)
      
      if (error) throw error
      
      toast.success('Supplier deleted', {
        description: `"${supplierName}" has been permanently deleted.`,
      })
      
      await fetchSuppliers(currentPage)
      
      if (pagination && suppliers.length === 1 && currentPage > 1) {
        await fetchSuppliers(currentPage - 1)
      }
    } catch (error) {
      console.error(error)
      toast.error('Failed to delete supplier', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  const handleFilterChange = async (key: keyof SupplierListFilters, value: string) => {
    const updatedFilters = { ...filters, [key]: value, page: 1 }
    setFilters(updatedFilters)
    setCurrentPage(1)
    await fetchSuppliers(1)
  }

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle description="Manage your suppliers and their information">
          Suppliers
        </PageTitle>
        <Button asChild>
          <Link href={routes.suppliers.create}>
            <Plus className="mr-2 h-4 w-4" />
            Add Supplier
          </Link>
        </Button>
      </PageHeader>

      <PageContent>
        <Card>
          <CardHeader>
            <CardTitle>All Suppliers</CardTitle>
            <CardDescription>
              A list of all suppliers in your inventory system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search suppliers..."
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact Person</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="w-[70px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        Loading suppliers...
                      </TableCell>
                    </TableRow>
                  ) : suppliers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        {filters.search
                          ? 'No suppliers found matching your search.'
                          : 'No suppliers yet.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    suppliers.map((supplier) => (
                      <TableRow key={supplier.id}>
                        <TableCell className="font-medium">
                          {supplier.name}
                        </TableCell>
                        <TableCell>{supplier.contact_person || '-'}</TableCell>
                        <TableCell>{supplier.email || '-'}</TableCell>
                        <TableCell>{supplier.phone || '-'}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link
                                  href={routes.suppliers.detail(supplier.id)}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={routes.suppliers.edit(supplier.id)}>
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleDelete(supplier.id, supplier.name)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
                  {pagination.total} suppliers
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchSuppliers(currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <div className="text-sm">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchSuppliers(currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </PageContent>
    </PageContainer>
  )
}