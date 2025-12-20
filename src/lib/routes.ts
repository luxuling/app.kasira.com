// lib/routes.ts
import { 
  Home, 
  Users, 
  Package, 
  Warehouse,
  type LucideIcon 
} from 'lucide-react'

export type RouteConfig = {
  path: string
  label: string
  icon?: LucideIcon
  description?: string
  children?: RouteConfig[]
}

export const routes = {
  // Auth routes
  auth: {
    login: '/auth/login',
  },
  
  // Main routes
  dashboard: '/dashboard',
  
  // Supplier routes
  suppliers: {
    list: '/dashboard/suppliers',
    create: '/dashboard/suppliers/create',
    edit: (id: string) => `/dashboard/suppliers/${id}/edit`,
    detail: (id: string) => `/dashboard/suppliers/${id}`,
  },
  
  // Product routes
  products: {
    list: '/dashboard/products',
    create: '/dashboard/products/create',
    edit: (id: string) => `/dashboard/products/${id}/edit`,
    detail: (id: string) => `/dashboard/products/${id}`,
  },
  
  // Inventory routes
  inventory: {
    list: '/dashboard/inventory',
    detail: (id: string) => `/dashboard/inventory/${id}`,
    history: (id: string) => `/dashboard/inventory/${id}/history`,
    adjustment: '/dashboard/inventory/adjustment',
    createAdjustment: '/dashboard/inventory/adjustment/create',
  },
} as const

// Navigation items for sidebar/menu
export const navigationItems: RouteConfig[] = [
  {
    path: routes.dashboard,
    label: 'Dashboard',
    icon: Home,
    description: 'Overview and statistics',
  },
  {
    path: routes.suppliers.list,
    label: 'Suppliers',
    icon: Users,
    description: 'Manage suppliers',
  },
  {
    path: routes.products.list,
    label: 'Products',
    icon: Package,
    description: 'Manage products and pricing',
  },
  {
    path: routes.inventory.list,
    label: 'Inventory',
    icon: Warehouse,
    description: 'Stock management and adjustments',
    children: [
      {
        path: routes.inventory.list,
        label: 'Stock List',
        description: 'View all product stock',
      },
      {
        path: routes.inventory.adjustment,
        label: 'Stock Adjustments',
        description: 'Manage stock adjustments',
      },
    ],
  },
]

// Public routes (no auth required)
export const publicRoutes = [
  routes.auth.login,
]

// Protected routes (auth required)
export const protectedRoutes = [
  routes.dashboard,
  '/dashboard',
]

// Helper function to check if route is public
export const isPublicRoute = (pathname: string): boolean => {
  return publicRoutes.some(route => pathname.startsWith(route))
}

// Helper function to check if route is protected
export const isProtectedRoute = (pathname: string): boolean => {
  return pathname.startsWith('/dashboard')
}

// Breadcrumb labels for custom naming
export const breadcrumbLabels: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/suppliers': 'Suppliers',
  '/dashboard/suppliers/create': 'Create Supplier',
  '/dashboard/products': 'Products',
  '/dashboard/products/create': 'Create Product',
  '/dashboard/inventory': 'Inventory',
  '/dashboard/inventory/adjustment': 'Stock Adjustments',
  '/dashboard/inventory/adjustment/create': 'Create Adjustment',
  '/auth/login': 'Sign In',
}
