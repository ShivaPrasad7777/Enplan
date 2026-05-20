/* eslint-disable @typescript-eslint/no-explicit-any */
jest.mock('../../src/services/whatsappGatewayCredentialsSaveService', () => ({
  saveWhatsappGatewayCredentials: jest.fn(),
}));

import { saveWhatsappGatewayCredentials } from '../../src/services/whatsappGatewayCredentialsSaveService';
import service, { toggleWhatsappGatewayEnable } from '../../src/services/whatsappGatewayToggleService';

const mockedSave = saveWhatsappGatewayCredentials as unknown as jest.Mock;

describe('toggleWhatsappGatewayEnable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws when id is falsy (empty string)', async () => {
    await expect(toggleWhatsappGatewayEnable('', true)).rejects.toThrow('Invalid id for toggleWhatsappGatewayEnable');
  });

  it('throws when id is falsy (0)', async () => {
    await expect(toggleWhatsappGatewayEnable(0, false)).rejects.toThrow('Invalid id for toggleWhatsappGatewayEnable');
  });

  it('calls save with numeric id and true isActive and returns the response', async () => {
    const resp = { ok: true };
    mockedSave.mockResolvedValue(resp);

    const result = await toggleWhatsappGatewayEnable(123, true);

    expect(mockedSave).toHaveBeenCalledTimes(1);
    expect(mockedSave).toHaveBeenCalledWith({ id: 123, is_active: true }, 'u');
    expect(result).toBe(resp);
  });

  it('calls save with string id and false isActive and logs debug', async () => {
    const resp = { saved: true };
    mockedSave.mockResolvedValue(resp);

    const debugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});

    const result = await toggleWhatsappGatewayEnable('abc', false);

    expect(mockedSave).toHaveBeenCalledWith({ id: 'abc', is_active: false }, 'u');
    expect(debugSpy).toHaveBeenCalledWith('[whatsappGatewayToggleService] toggle called', { payload: { id: 'abc', is_active: false } });
    expect(result).toBe(resp);

    debugSpy.mockRestore();
  });

  it('propagates errors from saveWhatsappGatewayCredentials', async () => {
    const err = new Error('save failed');
    mockedSave.mockRejectedValue(err);

    await expect(toggleWhatsappGatewayEnable('id-err', true)).rejects.toBe(err);
  });

  it('default export exposes the function', () => {
    expect(service.toggleWhatsappGatewayEnable).toBe(toggleWhatsappGatewayEnable);
  });
});
