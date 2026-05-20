import { SmtpConfigDto, SmtpConfigModel } from '../types/smtp';

export function mapDtoToModel(dto: SmtpConfigDto): SmtpConfigModel {
  return {
    id: dto.id,
    provider: dto.provider,
    smtp_server: dto.smtp_server,
    port: Number(dto.port) || 0,
    encryption: dto.encryption,
    username: dto.username,
    // Never return plaintext password to client
    password: undefined,
    has_password: !!dto.password,
    from_email: dto.from_email,
    is_active: dto.is_active,
    is_enable: dto.is_active,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

export function mapDtosToModels(dtos: SmtpConfigDto[]): SmtpConfigModel[] {
  return dtos.map(mapDtoToModel);
}
