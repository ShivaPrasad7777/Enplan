import { NavigateFunction } from 'react-router-dom';

export function navigateBack(navigate: NavigateFunction, location: any, basePath: string) {
  const returnPath = location?.state?.returnPath;
  if (returnPath) {
    navigate(returnPath, { replace: true });
    return;
  }
  if (window.history && (window.history.length > 1)) {
    navigate(-1);
    return;
  }
  navigate(`${basePath}/notification`, { replace: true });
}

function applyResetCore(setFormData: (d: any) => void, setValidationErrors: (e: any) => void, setIsFormModified: (b: boolean) => void, setIsValidationSuccessful: (b: boolean) => void, data: any) {
  setFormData(data);
  setValidationErrors({});
  setIsFormModified(false);
  setIsValidationSuccessful(false);
}

export function makeHandleCancel(openConfirm: (type: string, message: string, yesCb: () => void) => void, isFormModified: boolean, onBack: () => void) {
  // Backwards-compatible wrapper: delegate to explicit direct/confirm handlers
  if (isFormModified) {
    return makeHandleCancelWithConfirm(openConfirm, onBack);
  }
  return makeHandleCancelDirect(onBack);
}

export function makeHandleCancelWithConfirm(openConfirm: (type: string, message: string, yesCb: () => void) => void, onBack: () => void) {
  return () => openConfirm('cancel', 'Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?', () => onBack());
}

export function makeHandleCancelDirect(onBack: () => void) {
  return () => onBack();
}

export function makeHandleReset(opts: {
  openConfirm: (type: string, message: string, yesCb: () => void) => void;
  isFormModified: boolean;
  isEditMode: boolean;
  originalFormData: any;
  setFormData: (d: any) => void;
  defaultEmptyForm: any;
  setValidationErrors: (e: any) => void;
  setIsFormModified: (b: boolean) => void;
  setIsValidationSuccessful: (b: boolean) => void;
}) {
  const { openConfirm, isFormModified, isEditMode, originalFormData, setFormData, defaultEmptyForm, setValidationErrors, setIsFormModified, setIsValidationSuccessful } = opts;

  // Backwards-compatible wrapper: delegate to explicit direct/confirm helpers
  if (isFormModified) {
    return makeHandleResetWithConfirm({ openConfirm, isEditMode, originalFormData, setFormData, defaultEmptyForm, setValidationErrors, setIsFormModified, setIsValidationSuccessful });
  }
  return makeHandleResetDirect({ setFormData, isEditMode, originalFormData, defaultEmptyForm, setValidationErrors, setIsFormModified, setIsValidationSuccessful });
}

export function makeHandleResetWithConfirm(opts: {
  openConfirm: (type: string, message: string, yesCb: () => void) => void;
  isEditMode: boolean;
  originalFormData: any;
  setFormData: (d: any) => void;
  defaultEmptyForm: any;
  setValidationErrors: (e: any) => void;
  setIsFormModified: (b: boolean) => void;
  setIsValidationSuccessful: (b: boolean) => void;
}) {
  const { openConfirm, isEditMode, originalFormData, setFormData, defaultEmptyForm, setValidationErrors, setIsFormModified, setIsValidationSuccessful } = opts;
  return () => {
    const data = isEditMode && originalFormData ? originalFormData : defaultEmptyForm;
    openConfirm('reset', 'Once clicked, it will revert all entered data. Do you want to continue?', () => {
      applyResetCore(setFormData, setValidationErrors, setIsFormModified, setIsValidationSuccessful, data);
    });
  };
}

export function makeHandleResetDirect(opts: { setFormData: (d: any) => void; isEditMode: boolean; originalFormData: any; defaultEmptyForm: any; setValidationErrors: (e: any) => void; setIsFormModified: (b: boolean) => void; setIsValidationSuccessful: (b: boolean) => void; }) {
  const { setFormData, isEditMode, originalFormData, defaultEmptyForm, setValidationErrors, setIsFormModified, setIsValidationSuccessful } = opts;
  return () => {
    const data = isEditMode && originalFormData ? originalFormData : defaultEmptyForm;
    applyResetCore(setFormData, setValidationErrors, setIsFormModified, setIsValidationSuccessful, data);
  };
}
