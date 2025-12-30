'use client';

import { Button } from '@/components/ui/button';
import { useBluetoothPrinter } from '@/contexts/bluetooth-printer-context';
import { Printer, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export function PrinterStatus() {
  const { connect, disconnect, isConnected, isConnecting, isSupported } =
    useBluetoothPrinter();

  const handleConnectPrinter = async () => {
    const result = await connect();
    if (result.success) {
      toast.success('Printer connected successfully');
    } else {
      toast.error(result.error || 'Failed to connect to printer');
    }
  };

  const handleDisconnectPrinter = () => {
    disconnect();
    toast.info('Printer disconnected');
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      variant="outline"
      onClick={isConnected ? handleDisconnectPrinter : handleConnectPrinter}
      isLoading={isConnecting}
    >
      <Printer className="mr-2 h-4 w-4" />
      {isConnected ? (
        <>
          <CheckCircle2 className="mr-1 h-4 w-4 text-green-600" />
        </>
      ) : (
        <>
          <XCircle className="text-destructive mr-1 h-4 w-4" />
        </>
      )}
    </Button>
  );
}
