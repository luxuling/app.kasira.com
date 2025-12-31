import {
  Home,
  Users,
  Package,
  Warehouse,
  type LucideIcon,
  LayoutTemplate,
  MonitorDot,
  ReceiptText,
  DollarSign,
  ArrowDownLeft,
  ArrowUpRight,
  Tag,
  CreditCard,
  Settings,
} from 'lucide-react';

export type RouteConfig = {
  path: string;
  label: string;
  icon?: LucideIcon;
  description?: string;
  children?: RouteConfig[];
};

export const routes = {
  auth: {
    login: '/auth/login',
  },
  dashboard: '/dashboard',
  pos: '/dashboard/pos',
  transaction: {
    list: '/dashboard/transaction',
    detail: (id: string) => `/dashboard/transaction/${id}`,
  },
  management: {
    root: '/dashboard/management',
    suppliers: {
      list: '/dashboard/management/suppliers',
      create: '/dashboard/management/suppliers/create',
      edit: (id: string) => `/dashboard/management/suppliers/${id}/edit`,
      detail: (id: string) => `/dashboard/management/suppliers/${id}`,
    },
    products: {
      list: '/dashboard/management/products',
      create: '/dashboard/management/products/create',
      edit: (id: string) => `/dashboard/management/products/${id}/edit`,
      detail: (id: string) => `/dashboard/management/products/${id}`,
    },
    inventory: {
      list: '/dashboard/management/inventory',
      history: (id: string) => `/dashboard/management/inventory/${id}`,
      adjustment: '/dashboard/management/inventory/adjustment',
    },
    expenseCategories: {
      list: '/dashboard/management/expense-categories',
      create: '/dashboard/management/expense-categories/create',
      edit: (id: string) =>
        `/dashboard/management/expense-categories/${id}/edit`,
    },
  },
  finance: {
    root: '/dashboard/finance',
    cashIn: {
      list: '/dashboard/finance/cash-in',
      detail: (id: string) => `/dashboard/finance/cash-in/${id}`,
    },
    cashOut: {
      list: '/dashboard/finance/cash-out',
      detail: (id: string) => `/dashboard/finance/cash-out/${id}`,
    },
    expenses: {
      list: '/dashboard/finance/expenses',
      create: '/dashboard/finance/expenses/create',
      edit: (id: string) => `/dashboard/finance/expenses/${id}/edit`,
      detail: (id: string) => `/dashboard/finance/expenses/${id}`,
    },
  },
  settings: {
    index: '/dashboard/settings',
  },
} as const;

export const navigationItems: RouteConfig[] = [
  {
    path: routes.dashboard,
    label: 'Dashboard',
    icon: Home,
    description: 'Overview and statistics',
  },
  {
    path: routes.pos,
    label: 'POS',
    icon: MonitorDot,
    description: 'POS',
  },
  {
    path: routes.transaction.list,
    label: 'Transaction',
    icon: ReceiptText,
    description: 'Transaction',
  },
  {
    path: routes.management.root,
    label: 'Management',
    icon: LayoutTemplate,
    children: [
      {
        path: routes.management.suppliers.list,
        label: 'Suppliers',
        icon: Users,
        description: 'Manage suppliers',
      },
      {
        path: routes.management.products.list,
        label: 'Products',
        icon: Package,
        description: 'Manage products and pricing',
      },
      {
        path: routes.management.inventory.list,
        label: 'Inventory',
        icon: Warehouse,
        description: 'Stock management and adjustments',
      },
      {
        path: routes.management.expenseCategories.list,
        label: 'Expense Categories',
        icon: Tag,
        description: 'Manage expense categories',
      },
    ],
  },
  {
    path: routes.finance.root,
    label: 'Finance',
    icon: DollarSign,
    description: 'Cash flow management',
    children: [
      {
        path: routes.finance.cashIn.list,
        label: 'Cash In',
        icon: ArrowDownLeft,
        description: 'Money coming in from sales',
      },
      {
        path: routes.finance.cashOut.list,
        label: 'Cash Out',
        icon: ArrowUpRight,
        description: 'Money going out for restocking',
      },
      {
        path: routes.finance.expenses.list,
        label: 'Expenses',
        icon: CreditCard,
        description: 'Track business expenses',
      },
    ],
  },
  {
    path: routes.settings.index,
    label: 'Settings',
    icon: Settings,
    description: 'Configure application settings',
  },
];

export const publicRoutes = [routes.auth.login];

export const protectedRoutes = [routes.dashboard, '/dashboard'];

export const isPublicRoute = (pathname: string): boolean => {
  return publicRoutes.some((route) => pathname.startsWith(route));
};

export const isProtectedRoute = (pathname: string): boolean => {
  return pathname.startsWith('/dashboard');
};

// Breadcrumb labels for custom naming
export const breadcrumbLabels: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/transaction': 'Transactions',
  '/dashboard/management/suppliers': 'Suppliers',
  '/dashboard/management/suppliers/create': 'Create Supplier',
  '/dashboard/management/products': 'Products',
  '/dashboard/management/products/create': 'Create Product',
  '/dashboard/management/inventory': 'Inventory',
  '/dashboard/management/inventory/adjustment': 'Stock Adjustment',
  '/dashboard/management/expense-categories': 'Expense Categories',
  '/dashboard/management/expense-categories/create': 'Create Expense Category',
  '/dashboard/finance': 'Finance',
  '/dashboard/finance/cash-in': 'Cash In',
  '/dashboard/finance/cash-out': 'Cash Out',
  '/dashboard/finance/expenses': 'Expenses',
  '/dashboard/finance/expenses/create': 'Create Expense',
  '/dashboard/finance/expenses/[id]': 'Expense Details',
  '/auth/login': 'Sign In',
  '/dashboard/settings': 'Settings',
};
