'use client';

import { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from 'react';
import type { PrinterState } from '@/types/printer';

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

declare global {
  interface Navigator {
    bluetooth?: {
      requestDevice(options: {
        acceptAllDevices?: boolean;
        optionalServices?: string[];
      }): Promise<BluetoothDevice>;
      getDevices(): Promise<BluetoothDevice[]>;
    };
  }
}

interface BluetoothPrinterContextType extends PrinterState {
  connect: () => Promise<{ success: boolean; error?: string }>;
  print: (data: Uint8Array) => Promise<void>;
  disconnect: () => void;
  isSupported: boolean;
}

const BluetoothPrinterContext = createContext<BluetoothPrinterContextType | undefined>(undefined);

export function BluetoothPrinterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PrinterState>({
    device: null,
    characteristic: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  const deviceRef = useRef<BluetoothDevice | null>(null);

  useEffect(() => {
    return () => {
      if (deviceRef.current?.gatt.connected) {
        deviceRef.current.gatt.disconnect();
      }
    };
  }, []);

  const handleDisconnect = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isConnected: false,
      device: null,
      characteristic: null,
    }));
    deviceRef.current = null;
  }, []);

  const connect = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.bluetooth) {
      const error = 'Web Bluetooth is not supported in this browser';
      setState((prev) => ({ ...prev, error }));
      return { success: false, error };
    }

    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['e7810a71-73ae-499d-8c15-faa9aef0c3f2'],
      });

      deviceRef.current = device;
      localStorage.setItem('printerId', device.id);

      device.addEventListener('gattserverdisconnected', handleDisconnect);

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2'
      );
      const characteristics = await service.getCharacteristics();
      const characteristic = characteristics.find(
        (c) => c.properties.write || c.properties.writeWithoutResponse
      );

      if (!characteristic) {
        throw new Error('No writable characteristic found');
      }

      setState({
        device,
        characteristic,
        isConnected: true,
        isConnecting: false,
        error: null,
      });

      return { success: true };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to connect to printer';
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: errorMessage,
        device: null,
        characteristic: null,
        isConnected: false,
      }));
      deviceRef.current = null;
      return { success: false, error: errorMessage };
    }
  }, [handleDisconnect]);

  const print = useCallback(
    async (data: Uint8Array) => {
      if (!state.characteristic || !state.isConnected) {
        throw new Error('Printer not connected');
      }

      try {
        console.log("=====characteristic=====", state.characteristic);
        console.log("=====printing=====");
        console.log("=====total data length=====", data.length);
        
        // Determine chunk size based on characteristic properties
        // Start with 20 bytes (minimum safe size for BLE)
        // Some printers support larger chunks (typically 128, 256, or 512 bytes)
        let chunkSize = 20;
        
        // Try to use writeWithoutResponse for better performance if available
        const useWriteWithoutResponse = state.characteristic.properties.writeWithoutResponse;
        
        if (useWriteWithoutResponse) {
          // Can use slightly larger chunks with writeWithoutResponse
          chunkSize = 128;
        }
        
        console.log("=====using chunk size=====", chunkSize);
        console.log("=====write method=====", useWriteWithoutResponse ? "writeWithoutResponse" : "write");
        
        for (let i = 0; i < data.length; i += chunkSize) {
          const chunk = data.slice(i, Math.min(i + chunkSize, data.length));
          await state.characteristic.writeValue(chunk as BufferSource);
          
          // Delay between chunks - shorter for writeWithoutResponse
          await new Promise(resolve => setTimeout(resolve, useWriteWithoutResponse ? 5 : 10));
        }
        
        console.log("=====print complete=====");
      } catch (error) {
        console.log("=====error=====", error);
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to print';
        setState((prev) => ({ ...prev, error: errorMessage }));
        throw error;
      }
    },
    [state.characteristic, state.isConnected]
  );

  const disconnect = useCallback(() => {
    if (deviceRef.current?.gatt.connected) {
      deviceRef.current.removeEventListener(
        'gattserverdisconnected',
        handleDisconnect
      );
      deviceRef.current.gatt.disconnect();
    }
    deviceRef.current = null;
    localStorage.removeItem('printerId');
    setState((prev) => ({
      ...prev,
      isConnected: false,
      device: null,
      characteristic: null,
    }));
  }, [handleDisconnect]);

  useEffect(() => {
    console.log({ state });
  }, [state]);

  const value: BluetoothPrinterContextType = {
    ...state,
    connect,
    print,
    disconnect,
    isSupported: typeof navigator !== 'undefined' && 'bluetooth' in navigator,
  };

  return (
    <BluetoothPrinterContext.Provider value={value}>
      {children}
    </BluetoothPrinterContext.Provider>
  );
}

export function useBluetoothPrinter() {
  const context = useContext(BluetoothPrinterContext);
  if (context === undefined) {
    throw new Error('useBluetoothPrinter must be used within a BluetoothPrinterProvider');
  }
  return context;
}
