// Shared SMTP types for settingsAndConfig-app
// Keep interfaces as the single source of truth for DTO <-> Model mappings.
export interface SmtpConfigDto {
  id: string;
  provider: string;
  smtp_server: string;
  port: string; // DTOs use string for transport
  encryption: string;
  username: string;
  // Password may be present in server response but MUST NOT be exposed to client UI.
  password?: string;
  from_email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SmtpConfigModel {
  id: string;
  provider: string;
  smtp_server: string;
  port: number; // normalized numeric for client model
  encryption: string;
  username: string;
  // Do NOT expose raw password to client. Use has_password to indicate presence server-side.
  password?: string; // intentionally not populated in UI flows
  has_password?: boolean;
  from_email: string;
  is_active: boolean;
  is_enable: boolean; // derived toggle aligned with is_active
  created_at: string;
  updated_at: string;
}
