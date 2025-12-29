'use client';

import { useState, useCallback, useEffect } from 'react';
import type { PrinterState } from '@/types/printer';

const PRINTER_API_URL =
  process.env.NEXT_PUBLIC_PRINTER_API_URL || 'http://localhost:3000';

export function useUsbPrinter() {
  const [state, setState] = useState<PrinterState>({
    deviceId: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  const checkStatus = useCallback(async () => {
    try {
      const response = await fetch(`${PRINTER_API_URL}/api/printer/status`);
      const data = await response.json();
      setState((prev) => ({
        ...prev,
        isConnected: data.connected || false,
        deviceId: data.connected ? 'USB-Printer' : null,
        error: null,
      }));
    } catch {
      setState((prev) => ({
        ...prev,
        isConnected: false,
        error: 'Printer API not available',
      }));
    }
  }, []);

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const response = await fetch(`${PRINTER_API_URL}/api/printer/connect`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to connect to printer');
      }

      await checkStatus();
      return { success: true };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Connection failed';
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: errorMessage,
        isConnected: false,
      }));
      return { success: false, error: errorMessage };
    }
  }, [checkStatus]);

  const disconnect = useCallback(async () => {
    try {
      await fetch(`${PRINTER_API_URL}/api/printer/disconnect`, {
        method: 'POST',
      });
      setState({
        deviceId: null,
        isConnected: false,
        isConnecting: false,
        error: null,
      });
      localStorage.removeItem('printerId');
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  }, []);

  const printReceipt = useCallback(
    async (receiptData: Record<string, unknown>) => {
      if (!state.isConnected) {
        throw new Error('Printer not connected');
      }

      try {
        const response = await fetch(`${PRINTER_API_URL}/api/printer/receipt`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(receiptData),
        });

        if (!response.ok) {
          throw new Error('Failed to print receipt');
        }
      } catch (error) {
        throw error;
      }
    },
    [state.isConnected]
  );

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return {
    deviceId: state.deviceId,
    isConnected: state.isConnected,
    isConnecting: state.isConnecting,
    error: state.error,
    connect,
    disconnect,
    printReceipt,
    isSupported: true,
  };
}
