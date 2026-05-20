import { createNavigationHandlers } from '../../src/utils/navigationHandlers';

describe('createNavigationHandlers', () => {
  let navigate: jest.Mock;
  let setFormData: jest.Mock;
  let setValidationErrors: jest.Mock;
  let setIsFormModified: jest.Mock;
  let setIsValidationSuccessful: jest.Mock;
  let openConfirm: jest.Mock;

  beforeEach(() => {
    navigate = jest.fn();
    setFormData = jest.fn();
    setValidationErrors = jest.fn();
    setIsFormModified = jest.fn();
    setIsValidationSuccessful = jest.fn();
    openConfirm = jest.fn((type: string, message: string, yesCb: () => void) => {
      // keep behavior controlled from tests by inspecting the mock.calls
    });
    // ensure a clean history object for each test
    // ensure window.history is reset between tests
    try {
      // @ts-ignore
      if ((global as any).window && (global as any).window.history) delete (global as any).window.history;
    } catch (e) {
      // log instead of silently ignoring to make debugging easier
      // eslint-disable-next-line no-console
      console.warn('navigationHandlers test cleanup error:', e);
    }
  });

  it('navigates to returnPath when provided in location.state', () => {
    const location: any = { pathname: '/settings-and-config/x', state: { returnPath: '/custom/return' } };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: false,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: null,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleBack();

    expect(navigate).toHaveBeenCalledWith('/custom/return', { replace: true });
  });

  it('navigates -1 when history length > 1 and no returnPath', () => {
    const location: any = { pathname: '/settings-and-config/x', state: undefined };
    // simulate window.history.length > 1
    // set window.history.length > 1
    // @ts-ignore
    (global as any).window = (global as any).window || {};
    // @ts-ignore
    (global as any).window.history = { length: 3 };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: false,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: null,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleBack();

    expect(navigate).toHaveBeenCalledWith(-1);
  });

  it('navigates to basePath/notification when no returnPath and short history (settings-and-config)', () => {
    const location: any = { pathname: '/settings-and-config/abc', state: undefined };
    // ensure history length is minimal
    // @ts-ignore
    (global as any).window = (global as any).window || {};
    // @ts-ignore
    (global as any).window.history = { length: 1 };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: false,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: null,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleBack();

    expect(navigate).toHaveBeenCalledWith('/settings-and-config/notification', { replace: true });
  });

  it('navigates to admin basePath/notification when pathname indicates admin', () => {
    const location: any = { pathname: '/admin/settings-and-config/abc', state: undefined };
    // @ts-ignore
    (global as any).window = (global as any).window || {};
    // @ts-ignore
    (global as any).window.history = { length: 1 };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: false,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: null,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleBack();

    expect(navigate).toHaveBeenCalledWith('/admin/settings-and-config/notification', { replace: true });
  });

  it('opens confirm on cancel when form modified and yes callback triggers handleBack', () => {
    const location: any = { pathname: '/settings-and-config/x', state: { returnPath: '/r' } };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: true,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: null,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleCancel();

    expect(openConfirm).toHaveBeenCalled();
    const cb = openConfirm.mock.calls[0][2];
    // invoke the yes callback which should call handleBack and navigate to returnPath
    cb();
    expect(navigate).toHaveBeenCalledWith('/r', { replace: true });
  });

  it('calls handleBack directly on cancel when not modified', () => {
    const location: any = { pathname: '/settings-and-config/x', state: undefined };
    // @ts-ignore
    (global as any).window = (global as any).window || {};
    // @ts-ignore
    (global as any).window.history = { length: 1 };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: false,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: null,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleCancel();

    expect(openConfirm).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/settings-and-config/notification', { replace: true });
  });

  it('opens confirm on reset and restores originalFormData when in edit mode', () => {
    const original = { a: 1 };
    const location: any = { pathname: '/settings-and-config/x', state: undefined };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: true,
      isEditMode: true,
      originalFormData: original,
      defaultFormData: { b: 2 },
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleReset();

    expect(openConfirm).toHaveBeenCalled();
    const cb = openConfirm.mock.calls[0][2];
    cb();

    expect(setFormData).toHaveBeenCalledWith(original);
    expect(setValidationErrors).toHaveBeenCalledWith({});
    expect(setIsFormModified).toHaveBeenCalledWith(false);
    expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
  });

  it('opens confirm on reset and restores defaultFormData when not in edit mode', () => {
    const defaults = { b: 2 };
    const location: any = { pathname: '/settings-and-config/x', state: undefined };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: true,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: defaults,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleReset();

    expect(openConfirm).toHaveBeenCalled();
    const cb = openConfirm.mock.calls[0][2];
    cb();

    expect(setFormData).toHaveBeenCalledWith(defaults);
    expect(setValidationErrors).toHaveBeenCalledWith({});
    expect(setIsFormModified).toHaveBeenCalledWith(false);
    expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
  });

  it('does nothing on reset when form not modified', () => {
    const location: any = { pathname: '/settings-and-config/x', state: undefined };

    const handlers = createNavigationHandlers({
      navigate,
      location,
      isFormModified: false,
      isEditMode: false,
      originalFormData: null,
      defaultFormData: null,
      setFormData,
      setValidationErrors,
      setIsFormModified,
      setIsValidationSuccessful,
      openConfirm
    });

    handlers.handleReset();

    expect(openConfirm).not.toHaveBeenCalled();
    expect(setFormData).not.toHaveBeenCalled();
  });
});
