export interface SsoProviderDto {
  provider_id: number;
  name: string;
  description?: string;
  is_active: boolean;
  is_enable: boolean;
  created_at?: string;
  updated_at?: string;
}
