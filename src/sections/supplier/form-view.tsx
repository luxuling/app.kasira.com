'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { routes } from '@/lib/routes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { PageContainer, PageHeader, PageTitle, PageContent } from '@/components/ui/page-container'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

type SupplierFormData = {
  name: string
  contact_person: string
  email: string
  phone: string
  address: string
  notes: string
}

type SupplierFormViewProps = {
  supplierId?: string
}

export default function SupplierFormView({ supplierId }: SupplierFormViewProps) {
  const router = useRouter()
  const isEditMode = !!supplierId

  const [isLoading, setIsLoading] = React.useState(isEditMode)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [formData, setFormData] = React.useState<SupplierFormData>({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
  })

  const supabase = React.useMemo(() => createClient(), [])

  // Fetch supplier data in edit mode
  React.useEffect(() => {
    if (!isEditMode) return

    const fetchSupplier = async () => {
      try {
        setIsLoading(true)
        const { data, error } = await supabase
          .from('suppliers')
          .select('*')
          .eq('id', supplierId)
          .single()

        if (error) throw error

        if (data) {
          setFormData({
            name: data.name || '',
            contact_person: data.contact_person || '',
            email: data.email || '',
            phone: data.phone || '',
            address: data.address || '',
            notes: data.notes || '',
          })
        }
      } catch (error) {
        toast.error('Failed to load supplier', {
          description: error instanceof Error ? error.message : 'Unknown error',
        })
        router.push(routes.suppliers.list)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSupplier()
  }, [isEditMode, supplierId, supabase, router])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error('Validation Error', {
        description: 'Supplier name is required',
      })
      return
    }

    try {
      setIsSubmitting(true)

      const supplierData = {
        name: formData.name.trim(),
        contact_person: formData.contact_person.trim() || null,
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
        notes: formData.notes.trim() || null,
      }

      if (isEditMode) {
        // Update existing supplier
        const { error } = await supabase
          .from('suppliers')
          .update(supplierData)
          .eq('id', supplierId)

        if (error) throw error

        toast.success('Supplier updated', {
          description: 'The supplier has been successfully updated.',
        })
      } else {
        // Create new supplier
        const { error } = await supabase
          .from('suppliers')
          .insert([supplierData])

        if (error) throw error

        toast.success('Supplier created', {
          description: 'The supplier has been successfully created.',
        })
      }

      router.push(routes.suppliers.list)
    } catch (error) {
      toast.error(isEditMode ? 'Failed to update supplier' : 'Failed to create supplier', {
        description: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <PageContainer>
        <PageHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href={routes.suppliers.list}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <PageTitle description={isEditMode ? "Edit supplier information"
              : "Add a new supplier to your inventory system"}>
              {isEditMode ? 'Edit Supplier' : 'Create Supplier'}
            </PageTitle>
          </div>
        </PageHeader>
        <PageContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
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
          <PageTitle description={isEditMode ? "Edit supplier information"
            : "Add a new supplier to your inventory system"}>
            {isEditMode ? 'Edit Supplier' : 'Create Supplier'}
          </PageTitle>
        </div>
      </PageHeader>

      <PageContent>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Supplier Information</CardTitle>
                  <CardDescription>
                    {isEditMode ? 'Update the details of the supplier' : 'Enter the basic details of the supplier'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Supplier Name <span className="text-destructive">*</span>
                    </Label>
                    <Input id="name" name="name" placeholder="Enter supplier name" value={formData.name}
                      onChange={handleChange} required disabled={isSubmitting} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact_person">Contact Person</Label>
                    <Input id="contact_person" name="contact_person" placeholder="Enter contact person name"
                      value={formData.contact_person} onChange={handleChange} disabled={isSubmitting} />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" type="email" placeholder="supplier@example.com"
                        value={formData.email} onChange={handleChange} disabled={isSubmitting} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" name="phone" type="tel" placeholder="+62 123 4567 8900" value={formData.phone}
                        onChange={handleChange} disabled={isSubmitting} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea id="address" name="address" placeholder="Enter supplier address" value={formData.address}
                      onChange={handleChange} disabled={isSubmitting} rows={3} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea id="notes" name="notes" placeholder="Additional notes or comments" value={formData.notes}
                      onChange={handleChange} disabled={isSubmitting} rows={4} />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                  <CardDescription>
                    Save or cancel your changes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting
                      ? (isEditMode ? 'Updating...' : 'Creating...')
                      : (isEditMode ? 'Update Supplier' : 'Create Supplier')
                    }
                  </Button>
                  <Button type="button" variant="outline" className="w-full" asChild disabled={isSubmitting}>
                    <Link href={routes.suppliers.list}>Cancel</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Fields marked with <span className="text-destructive">*</span> are required. All other fields are
                    optional but recommended for better supplier management.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </PageContent>
    </PageContainer>
  )
}
