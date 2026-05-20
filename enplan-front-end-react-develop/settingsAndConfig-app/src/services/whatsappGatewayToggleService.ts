import { saveWhatsappGatewayCredentials } from './whatsappGatewayCredentialsSaveService';

/**
 * Toggle the is_active flag for a WhatsApp gateway credential.
 * Performs a minimal update: set is_active and id on the row.
 */
export async function toggleWhatsappGatewayEnable(id: string | number, isActive: boolean) {
  if (!id) throw new Error('Invalid id for toggleWhatsappGatewayEnable');
  const payload: any = { id, is_active: isActive };
  console.debug('[whatsappGatewayToggleService] toggle called', { payload });
  return saveWhatsappGatewayCredentials(payload, 'u');
}

export default { toggleWhatsappGatewayEnable };
