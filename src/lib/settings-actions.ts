import { createClient } from '@/lib/supabase/client';
import type { TaxRateResponse } from '@/types/settings';

export const settingsActions = {
  async getTaxRate(): Promise<TaxRateResponse> {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'tax_rate')
        .single();

      if (error) throw error;

      const taxRate = data ? parseFloat(data.value) : 0;
      return { data: taxRate, error: null };
    } catch (error) {
      console.error('Error fetching tax rate:', error);
      return { data: 0, error };
    }
  },

  async updateTaxRate(rate: number): Promise<{ error: unknown }> {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('app_settings')
        .update({
          value: rate.toString(),
          updated_at: new Date().toISOString(),
        })
        .eq('key', 'tax_rate');

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error updating tax rate:', error);
      return { error };
    }
  },

  validateTaxRate(rate: number): boolean {
    return rate >= 0 && rate <= 1;
  },
};
