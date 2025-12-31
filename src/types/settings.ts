export interface AppSetting {
  id: string;
  key: string;
  value: string;
  description: string | null;
  updated_at: string;
  created_at: string;
}

export interface TaxRateResponse {
  data: number;
  error: unknown;
}
