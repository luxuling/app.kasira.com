'use client'

import * as React from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { routes } from '@/lib/routes'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { PageContainer, PageHeader, PageTitle, PageContent } from '@/components/ui/page-container'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  ArrowLeft, 
  Edit, 
  Mail, 
  Phone, 
  MapPin, 
  User, 
  Building,
  Calendar,
  FileText
} from 'lucide-react'
import { formatDateTime } from '@/lib/utils'
import { toast } from 'sonner'

type Supplier = {
  id: string
  name: string
  contact_person: string | null
  email: string | null
  phone: string | null
  address: string | null
  notes: string | null
  created_at: string
  updated_at: string | null
}

export default function SupplierDetailView({ supplierId }: { supplierId: string }) {
  const [supplier, setSupplier] = React.useState<Supplier | null>(null)
  const [loading, setLoading] = React.useState(true)

  const supabase = React.useMemo(() => createClient(), [])

  const fetchSupplier = React.useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .eq('id', supplierId)
        .single()

      if (error) throw error
      setSupplier(data)
    } catch (error) {
      console.error('Error fetching supplier:', error)
      toast.error('Failed to load supplier', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setLoading(false)
    }
  }, [supplierId, supabase])

  React.useEffect(() => {
    fetchSupplier()
  }, [fetchSupplier])

  if (loading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.suppliers.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1">
              <PageTitle description="Loading supplier details...">
                Detail Supplier
              </PageTitle>
            </div>
          </div>
        </PageHeader>
        <PageContent>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </PageContent>
      </PageContainer>
    )
  }

  if (!supplier) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.suppliers.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1">
              <PageTitle description="Supplier not found">
                Detail Supplier
              </PageTitle>
            </div>
          </div>
        </PageHeader>
        <PageContent>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">
                  The supplier you&apos;re looking for doesn&apos;t exist or has been deleted.
                </p>
                <Button asChild>
                  <Link href={routes.suppliers.list}>
                    Back to Suppliers
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </PageContent>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={routes.suppliers.list}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <PageTitle description="View detailed information about this supplier">
              Detail Supplier
            </PageTitle>
          </div>
        </div>
      </PageHeader>

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Building className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{supplier.name}</CardTitle>
                    <CardDescription>Supplier Information</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Contact Person */}
                {supplier.contact_person && (
                  <div className="flex items-start gap-3">
                    <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Contact Person</p>
                      <p className="text-sm text-muted-foreground">{supplier.contact_person}</p>
                    </div>
                  </div>
                )}

                {/* Email */}
                {supplier.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Email</p>
                      <a 
                        href={`mailto:${supplier.email}`} 
                        className="text-sm text-primary hover:underline"
                      >
                        {supplier.email}
                      </a>
                    </div>
                  </div>
                )}

                {/* Phone */}
                {supplier.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Phone</p>
                      <a 
                        href={`tel:${supplier.phone}`} 
                        className="text-sm text-primary hover:underline"
                      >
                        {supplier.phone}
                      </a>
                    </div>
                  </div>
                )}

                {/* Address */}
                {supplier.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Address</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {supplier.address}
                      </p>
                    </div>
                  </div>
                )}

                {/* Notes */}
                {supplier.notes && (
                  <>
                    <Separator />
                    <div className="flex items-start gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Notes</p>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {supplier.notes}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions Card */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>
                  Quick actions for this supplier
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" asChild>
                  <Link href={routes.suppliers.edit(supplier.id)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Supplier
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href={routes.suppliers.list}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Suppliers
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Details Card */}
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
                <CardDescription>
                  Additional information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">Created</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(supplier.created_at)}
                    </p>
                  </div>
                </div>
                
                {supplier.updated_at && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">Last Updated</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDateTime(supplier.updated_at)}
                      </p>
                    </div>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <p className="font-medium text-sm">Supplier ID</p>
                  <Badge variant="secondary" className="text-xs">
                    {supplier.id}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="default" className="w-full justify-center py-2">
                  Active
                </Badge>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  This supplier is currently active in the system
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContent>
    </PageContainer>
  )
}