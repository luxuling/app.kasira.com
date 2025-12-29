export interface PrinterState {
  deviceId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

export interface ReceiptData {
  storeName: string;
  saleId: string;
  customerId: string;
  date: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  cashReceived: number;
  change: number;
}
