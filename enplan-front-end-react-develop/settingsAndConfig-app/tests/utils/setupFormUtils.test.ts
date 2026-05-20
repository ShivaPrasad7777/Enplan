import { useEditDataFetch } from '../../src/utils/setupFormUtils';

describe('useEditDataFetch', () => {
  let consoleLogSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('does nothing when not in edit mode', async () => {
    const fetchDataFn = jest.fn().mockResolvedValue([]);

    const fn = useEditDataFetch({
      isEditMode: false,
      editProviderId: 'id',
      fetchDataFn,
      findConfigFn: () => undefined,
      mapToFormDataFn: (x: any) => x,
      setFormData: () => {},
    });

    await fn();

    expect(fetchDataFn).not.toHaveBeenCalled();
  });

  test('does nothing when editProviderId is missing', async () => {
    const fetchDataFn = jest.fn().mockResolvedValue([]);

    const fn = useEditDataFetch({
      isEditMode: true,
      // editProviderId omitted
      fetchDataFn,
      findConfigFn: () => undefined,
      mapToFormDataFn: (x: any) => x,
      setFormData: () => {},
    } as any);

    await fn();

    expect(fetchDataFn).not.toHaveBeenCalled();
  });

  test('loads existing config and calls all provided setters (password true)', async () => {
    const existing = { id: 'p1', value: 'v', has_password: true };
    const fetchDataFn = jest.fn().mockResolvedValue([existing]);
    const findConfigFn = jest.fn().mockImplementation((configs: any[]) => configs.find(c => c.id === 'p1'));
    const mapToFormDataFn = jest.fn().mockImplementation((c: any) => ({ mapped: c.value }));

    const setFormData = jest.fn();
    const setOriginalFormData = jest.fn();
    const setOriginalHasPassword = jest.fn();
    const setPasswordChanged = jest.fn();
    const setIsFormModified = jest.fn();

    const fn = useEditDataFetch({
      isEditMode: true,
      editProviderId: 'p1',
      fetchDataFn,
      findConfigFn,
      mapToFormDataFn,
      setFormData,
      setOriginalFormData,
      setOriginalHasPassword,
      setPasswordChanged,
      setIsFormModified,
      logMessage: 'TEST_LOG',
    });

    await fn();

    expect(fetchDataFn).toHaveBeenCalled();
    expect(findConfigFn).toHaveBeenCalledWith([existing], 'p1');
    expect(mapToFormDataFn).toHaveBeenCalledWith(existing);
    expect(setFormData).toHaveBeenCalledWith({ mapped: 'v' });
    expect(setOriginalFormData).toHaveBeenCalledWith({ mapped: 'v' });
    expect(setOriginalHasPassword).toHaveBeenCalledWith(true);
    expect(setPasswordChanged).toHaveBeenCalledWith(false);
    expect(setIsFormModified).toHaveBeenCalledWith(false);
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  test('when existing config has no has_password field, do not call setOriginalHasPassword', async () => {
    const existing = { id: 'p2', value: 'v2' };
    const fetchDataFn = jest.fn().mockResolvedValue([existing]);
    const findConfigFn = jest.fn().mockImplementation((configs: any[]) => configs[0]);
    const mapToFormDataFn = jest.fn().mockImplementation((c: any) => ({ mapped: c.value }));

    const setFormData = jest.fn();
    const setOriginalHasPassword = jest.fn();

    const fn = useEditDataFetch({
      isEditMode: true,
      editProviderId: 'p2',
      fetchDataFn,
      findConfigFn,
      mapToFormDataFn,
      setFormData,
      setOriginalHasPassword,
    } as any);

    await fn();

    expect(setFormData).toHaveBeenCalled();
    expect(setOriginalHasPassword).not.toHaveBeenCalled();
  });

  test('warns when no existing config is found', async () => {
    const fetchDataFn = jest.fn().mockResolvedValue([{ id: 'x' }]);
    const findConfigFn = jest.fn().mockReturnValue(undefined);

    const setFormData = jest.fn();

    const fn = useEditDataFetch({
      isEditMode: true,
      editProviderId: 'missing',
      fetchDataFn,
      findConfigFn,
      mapToFormDataFn: (c: any) => c,
      setFormData,
    } as any);

    await fn();

    expect(consoleWarnSpy).toHaveBeenCalled();
    expect(setFormData).not.toHaveBeenCalled();
  });

  test('logs error when fetchDataFn throws', async () => {
    const fetchDataFn = jest.fn().mockRejectedValue(new Error('boom'));

    const fn = useEditDataFetch({
      isEditMode: true,
      editProviderId: 'any',
      fetchDataFn,
      findConfigFn: () => undefined,
      mapToFormDataFn: (c: any) => c,
      setFormData: () => {},
    } as any);

    await fn();

    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
