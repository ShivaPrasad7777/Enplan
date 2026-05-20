import { toggleSmsGatewayEnable } from '../../src/services/smsGatewayToggleService';

// Mock dependencies
jest.mock('../../src/services/smsGatewayCredentialsFetchService', () => ({
  fetchSmsGatewayCredentialsFromApi: jest.fn(),
}));

jest.mock('../../src/services/smsGatewayCredentialsSaveService', () => ({
  saveSmsGatewayCredentials: jest.fn(),
}));

import { fetchSmsGatewayCredentialsFromApi } from '../../src/services/smsGatewayCredentialsFetchService';
import { saveSmsGatewayCredentials } from '../../src/services/smsGatewayCredentialsSaveService';

const mockedFetch = fetchSmsGatewayCredentialsFromApi as jest.MockedFunction<typeof fetchSmsGatewayCredentialsFromApi>;
const mockedSave = saveSmsGatewayCredentials as jest.MockedFunction<typeof saveSmsGatewayCredentials>;

describe('smsGatewayToggleService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws when id is falsy (empty string)', async () => {
    await expect(toggleSmsGatewayEnable('', true)).rejects.toThrow('Invalid id for toggleSmsGatewayEnable');
  });

  it('throws when id is falsy (0)', async () => {
    await expect(toggleSmsGatewayEnable(0, false)).rejects.toThrow('Invalid id for toggleSmsGatewayEnable');
  });

  it('calls save with gateway_name when record found with gateway_name', async () => {
    const apiResult = [{ id: 1, gateway_name: 'Twilio', account_sid: 'AC123', auth_token: 'TKN', phone_number: '+1000000000' } as any];
    mockedFetch.mockResolvedValue(apiResult as any);
    const saveResponse = { status: 'ok' } as any;
    mockedSave.mockResolvedValue(saveResponse);

    const res = await toggleSmsGatewayEnable(1, true);

    expect(mockedFetch).toHaveBeenCalled();
    expect(mockedSave).toHaveBeenCalledWith({ id: 1, is_active: true, gateway_name: 'Twilio', account_sid: 'AC123', auth_token: 'TKN', phone_number: '+1000000000' }, 'u');
    expect(res).toBe(saveResponse);
  });

  it('does not include gateway_name when record found without gateway_name', async () => {
    const apiResult = [{ id: '2', some_field: 'value' } as any];
    mockedFetch.mockResolvedValue(apiResult as any);
    const saveResponse = { status: 'saved' } as any;
    mockedSave.mockResolvedValue(saveResponse);

    const res = await toggleSmsGatewayEnable('2', false);

    expect(mockedFetch).toHaveBeenCalled();
    expect(mockedSave).toHaveBeenCalledWith({ id: '2', is_active: false }, 'u');
    expect(res).toBe(saveResponse);
  });

  it('handles no matching record (empty list) by only sending id and is_active', async () => {
    mockedFetch.mockResolvedValue([] as any);
    const saveResponse = { ok: true } as any;
    mockedSave.mockResolvedValue(saveResponse);

    const res = await toggleSmsGatewayEnable(999, true);

    expect(mockedFetch).toHaveBeenCalled();
    expect(mockedSave).toHaveBeenCalledWith({ id: 999, is_active: true }, 'u');
    expect(res).toBe(saveResponse);
  });

  it('matches numeric id in record when passed id is string (String comparison)', async () => {
    const apiResult = [{ id: 55, gateway_name: 'Nexmo', api_key: 'K', api_secret: 'S', brand_name: 'B' } as any];
    mockedFetch.mockResolvedValue(apiResult as any);
    const saveResponse = { result: 'ok' } as any;
    mockedSave.mockResolvedValue(saveResponse);

    const res = await toggleSmsGatewayEnable('55', false);

    expect(mockedFetch).toHaveBeenCalled();
    expect(mockedSave).toHaveBeenCalledWith({ id: '55', is_active: false, gateway_name: 'Nexmo', api_key: 'K', api_secret: 'S', brand_name: 'B' }, 'u');
    expect(res).toBe(saveResponse);
  });

  it('propagates error when fetch fails', async () => {
    const err = new Error('fetch failed');
    mockedFetch.mockRejectedValue(err);

    await expect(toggleSmsGatewayEnable(10, true)).rejects.toThrow('fetch failed');
    expect(mockedFetch).toHaveBeenCalled();
    // save should not be called when fetch fails
    expect(mockedSave).not.toHaveBeenCalled();
  });

  it('propagates error when save fails', async () => {
    mockedFetch.mockResolvedValue([{ id: 20, gateway_name: 'G' } as any]);
    const err = new Error('save failed');
    mockedSave.mockRejectedValue(err);

    await expect(toggleSmsGatewayEnable(20, false)).rejects.toThrow('save failed');
    expect(mockedFetch).toHaveBeenCalled();
    expect(mockedSave).toHaveBeenCalledWith({ id: 20, is_active: false, gateway_name: 'G' }, 'u');
  });
});
