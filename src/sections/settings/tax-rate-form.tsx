'use client';

import * as React from 'react';
import { settingsActions } from '@/lib/settings-actions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2, Save, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { decimalInputToNumber, decimalToInput, inputToDecimal } from '@/lib/utils/number-formatter';

export default function TaxRateForm() {
  const [taxRate, setTaxRate] = React.useState<string>('');
  const [newTaxRate, setNewTaxRate] = React.useState<string>('0');
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string>('');

  React.useEffect(() => {
    const fetchTaxRate = async () => {
      try {
        const { data } = await settingsActions.getTaxRate();
        setTaxRate(decimalToInput(data));
        setNewTaxRate(decimalToInput((data * 100)));
      } catch {
        toast.error('Failed to load tax rate');
      } finally {
        setIsLoading(false);
      }
    };
    fetchTaxRate();
  }, []);

  const handleSave = async () => {
    setError('');
    const rateAsDecimal = decimalInputToNumber(newTaxRate) / 100;

    if (!settingsActions.validateTaxRate(rateAsDecimal)) {
      setError('Tax rate must be between 0% and 100%');
      return;
    }

    try {
      setIsSaving(true);
      const { error } = await settingsActions.updateTaxRate(rateAsDecimal);
      if (error) throw error;

      setTaxRate(decimalToInput(rateAsDecimal));
      toast.success('Tax rate updated successfully', {
        description: 'New rate will apply to all new transactions',
      });
    } catch (err) {
      toast.error('Failed to update tax rate', {
        description: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Tax Rate Configuration</CardTitle>
        <CardDescription>
          Configure the tax rate applied to sales transactions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-muted rounded-lg p-4">
          <p className="text-sm">
            <span className="font-medium">Current Tax Rate:</span>{' '}
            <span className="text-lg font-semibold">
              {Math.round(decimalInputToNumber(taxRate) * 100)}%
            </span>
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="taxRateInput">New Tax Rate (%)</Label>
          <Input
            id="taxRateInput"
            min="0"
            max="100"
            step="0.01"
            value={newTaxRate}
            onChange={(e) => setNewTaxRate(inputToDecimal(e.target.value))}
            placeholder="Enter tax rate (e.g., 0, 11, 10.5)"
            disabled={isSaving}
          />
          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="text-sm text-amber-800 dark:text-amber-200">
            <p className="font-medium">Important:</p>
            <p>
              This change will only apply to new transactions. Historical
              transactions will retain their original tax rate (e.g., 11% for
              older sales).
            </p>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full sm:w-auto"
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Tax Rate
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
