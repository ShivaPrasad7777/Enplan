import {
  navigateBack,
  makeHandleCancel,
  makeHandleCancelWithConfirm,
  makeHandleCancelDirect,
  makeHandleReset,
  makeHandleResetWithConfirm,
  makeHandleResetDirect,
} from '../../src/utils/formHelpers';

describe('utils/formHelpers', () => {
  beforeEach(() => {
    // ensure a clean history object between tests
    // @ts-ignore
    delete (window as any).history;
  });

  describe('navigateBack', () => {
    it('navigates to returnPath when present in location.state', () => {
      const navigate = jest.fn();
      const location: any = { state: { returnPath: '/previous' } };
      navigateBack(navigate as any, location, '/base');
      expect(navigate).toHaveBeenCalledWith('/previous', { replace: true });
    });

    it('navigates -1 when history.length > 1', () => {
      // @ts-ignore
      window.history = { length: 4 };
      const navigate = jest.fn();
      navigateBack(navigate as any, { state: {} } as any, '/b');
      expect(navigate).toHaveBeenCalledWith(-1 as any);
    });

    it('navigates to basePath/notification when history.length <= 1', () => {
      // length === 1
      // @ts-ignore
      window.history = { length: 1 };
      const navigate = jest.fn();
      navigateBack(navigate as any, { state: {} } as any, '/basePath');
      expect(navigate).toHaveBeenCalledWith('/basePath/notification', { replace: true });
    });

    it('navigates to basePath/notification when history is present but length undefined', () => {
      // history object but no length property
      // @ts-ignore
      window.history = {};
      const navigate = jest.fn();
      navigateBack(navigate as any, { state: {} } as any, '/bp');
      expect(navigate).toHaveBeenCalledWith('/bp/notification', { replace: true });
    });

    it('navigates to basePath/notification when history is undefined', () => {
      // @ts-ignore
      delete (window as any).history;
      const navigate = jest.fn();
      navigateBack(navigate as any, { state: {} } as any, '/x');
      expect(navigate).toHaveBeenCalledWith('/x/notification', { replace: true });
    });
  });

  describe('makeHandleCancel variants', () => {
    it('makeHandleCancel returns confirm handler when modified', () => {
      const openConfirm = jest.fn((type, msg, yes) => yes());
      const onBack = jest.fn();
      // ensure history triggers navigate -1 inside onBack if used; here we just test onBack called
      const handler = makeHandleCancel(openConfirm as any, true, onBack as any);
      handler();
      expect(openConfirm).toHaveBeenCalledWith('cancel', expect.any(String), expect.any(Function));
      expect(onBack).toHaveBeenCalled();
    });

    it('makeHandleCancel returns direct handler when not modified', () => {
      const onBack = jest.fn();
      const handler = makeHandleCancel(jest.fn() as any, false, onBack as any);
      handler();
      expect(onBack).toHaveBeenCalled();
    });

    it('makeHandleCancelWithConfirm invokes openConfirm with yesCb that calls onBack', () => {
      const onBack = jest.fn();
      const openConfirm = jest.fn((t, m, yes) => yes());
      const fn = makeHandleCancelWithConfirm(openConfirm as any, onBack as any);
      fn();
      expect(openConfirm).toHaveBeenCalledWith('cancel', expect.any(String), expect.any(Function));
      expect(onBack).toHaveBeenCalled();
    });

    it('makeHandleCancelDirect returns a function that immediately calls onBack', () => {
      const onBack = jest.fn();
      const fn = makeHandleCancelDirect(onBack as any);
      fn();
      expect(onBack).toHaveBeenCalled();
    });
  });

  describe('makeHandleReset variants', () => {
    it('makeHandleResetWithConfirm uses originalFormData when edit mode and yesCb triggers applyResetCore', () => {
      const setFormData = jest.fn();
      const setValidationErrors = jest.fn();
      const setIsFormModified = jest.fn();
      const setIsValidationSuccessful = jest.fn();
      const original = { a: 2 };
      const openConfirm = jest.fn((t, m, yes) => yes());

      const fn = makeHandleResetWithConfirm({
        openConfirm: openConfirm as any,
        isEditMode: true,
        originalFormData: original,
        setFormData: setFormData as any,
        defaultEmptyForm: { a: 1 },
        setValidationErrors: setValidationErrors as any,
        setIsFormModified: setIsFormModified as any,
        setIsValidationSuccessful: setIsValidationSuccessful as any,
      });

      fn();
      expect(openConfirm).toHaveBeenCalledWith('reset', expect.any(String), expect.any(Function));
      expect(setFormData).toHaveBeenCalledWith(original);
      expect(setValidationErrors).toHaveBeenCalledWith({});
      expect(setIsFormModified).toHaveBeenCalledWith(false);
      expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
    });

    it('makeHandleResetWithConfirm uses defaultEmptyForm when not edit mode', () => {
      const setFormData = jest.fn();
      const setValidationErrors = jest.fn();
      const setIsFormModified = jest.fn();
      const setIsValidationSuccessful = jest.fn();
      const openConfirm = jest.fn((t, m, yes) => yes());
      const defaultEmpty = { x: 1 };

      const fn = makeHandleResetWithConfirm({
        openConfirm: openConfirm as any,
        isEditMode: false,
        originalFormData: null,
        setFormData: setFormData as any,
        defaultEmptyForm: defaultEmpty,
        setValidationErrors: setValidationErrors as any,
        setIsFormModified: setIsFormModified as any,
        setIsValidationSuccessful: setIsValidationSuccessful as any,
      });

      fn();
      expect(setFormData).toHaveBeenCalledWith(defaultEmpty);
      expect(setValidationErrors).toHaveBeenCalledWith({});
    });

    it('makeHandleResetDirect resets immediately to originalFormData when edit mode', () => {
      const setFormData = jest.fn();
      const setValidationErrors = jest.fn();
      const setIsFormModified = jest.fn();
      const setIsValidationSuccessful = jest.fn();
      const original = { a: 9 };

      const fn = makeHandleResetDirect({
        setFormData: setFormData as any,
        isEditMode: true,
        originalFormData: original,
        defaultEmptyForm: { a: 0 },
        setValidationErrors: setValidationErrors as any,
        setIsFormModified: setIsFormModified as any,
        setIsValidationSuccessful: setIsValidationSuccessful as any,
      });

      fn();
      expect(setFormData).toHaveBeenCalledWith(original);
      expect(setValidationErrors).toHaveBeenCalledWith({});
      expect(setIsFormModified).toHaveBeenCalledWith(false);
      expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
    });

    it('makeHandleResetDirect resets immediately to defaultEmptyForm when not edit mode', () => {
      const setFormData = jest.fn();
      const setValidationErrors = jest.fn();
      const setIsFormModified = jest.fn();
      const setIsValidationSuccessful = jest.fn();

      const fn = makeHandleResetDirect({
        setFormData: setFormData as any,
        isEditMode: false,
        originalFormData: null,
        defaultEmptyForm: { foo: 'bar' },
        setValidationErrors: setValidationErrors as any,
        setIsFormModified: setIsFormModified as any,
        setIsValidationSuccessful: setIsValidationSuccessful as any,
      });

      fn();
      expect(setFormData).toHaveBeenCalledWith({ foo: 'bar' });
      expect(setValidationErrors).toHaveBeenCalledWith({});
    });

    it('makeHandleReset delegates to confirm when isFormModified is true', () => {
      const setFormData = jest.fn();
      const setValidationErrors = jest.fn();
      const setIsFormModified = jest.fn();
      const setIsValidationSuccessful = jest.fn();
      const original = { yay: 123 };
      const openConfirm = jest.fn((t, m, yes) => yes());

      const wrapper = makeHandleReset({
        openConfirm: openConfirm as any,
        isFormModified: true,
        isEditMode: true,
        originalFormData: original,
        setFormData: setFormData as any,
        defaultEmptyForm: { yay: 1 },
        setValidationErrors: setValidationErrors as any,
        setIsFormModified: setIsFormModified as any,
        setIsValidationSuccessful: setIsValidationSuccessful as any,
      });

      expect(typeof wrapper).toBe('function');
      wrapper();
      expect(openConfirm).toHaveBeenCalled();
      expect(setFormData).toHaveBeenCalledWith(original);
    });

    it('makeHandleReset delegates to direct when isFormModified is false', () => {
      const setFormData = jest.fn();
      const setValidationErrors = jest.fn();
      const setIsFormModified = jest.fn();
      const setIsValidationSuccessful = jest.fn();
      const original = { yay: 777 };

      const wrapper = makeHandleReset({
        openConfirm: jest.fn() as any,
        isFormModified: false,
        isEditMode: true,
        originalFormData: original,
        setFormData: setFormData as any,
        defaultEmptyForm: { yay: 1 },
        setValidationErrors: setValidationErrors as any,
        setIsFormModified: setIsFormModified as any,
        setIsValidationSuccessful: setIsValidationSuccessful as any,
      });

      expect(typeof wrapper).toBe('function');
      wrapper();
      expect(setFormData).toHaveBeenCalledWith(original);
    });
  });
});
