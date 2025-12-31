interface BluetoothDevice {
  id: string;
  name: string | null;
  gatt: BluetoothRemoteGATTServer;
  addEventListener(event: string, listener: EventListener): void;
  removeEventListener(event: string, listener: EventListener): void;
}

interface BluetoothRemoteGATTServer {
  connected: boolean;
  connect(): Promise<BluetoothRemoteGATTServer>;
  disconnect(): void;
  getPrimaryService(service: string): Promise<BluetoothRemoteGATTService>;
}

interface BluetoothRemoteGATTService {
  getCharacteristic(
    characteristic: string
  ): Promise<BluetoothRemoteGATTCharacteristic>;
  getCharacteristics(): Promise<BluetoothRemoteGATTCharacteristic[]>;
}

interface BluetoothRemoteGATTCharacteristic {
  properties: {
    read?: boolean;
    write?: boolean;
    writeWithoutResponse?: boolean;
  };
  writeValue(data: BufferSource): Promise<void>;
}

export interface PrinterState {
  device: BluetoothDevice | null;
  characteristic: BluetoothRemoteGATTCharacteristic | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

export interface ReceiptData {
  sale_number: string;
  customer_name: string;
  items: Array<{
    id: string;
    product_name: string;
    quantity: number;
    subtotal: number;
  }>;
  subtotal: number;
  tax: number;
  tax_rate: number;
  discount: number;
  total: number;
  payment_received: number;
  change_amount: number;
  created_at: string;
}
