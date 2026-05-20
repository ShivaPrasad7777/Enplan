/**
 * Common navigation utilities for setup forms
 * Eliminates duplication of navigation handlers across multiple setup components
 */

import { NavigateFunction, Location } from 'react-router-dom';
import { getBasePathFromPathname } from '../pages/settingsAndConfig/setupHelpers';

export interface NavigationHandlers {
  handleBack: () => void;
  handleCancel: () => void;
  handleReset: () => void;
}

export interface NavigationConfig {
  navigate: NavigateFunction;
  location: Location;
  isFormModified: boolean;
  isEditMode: boolean;
  originalFormData: any;
  defaultFormData: any;
  setFormData: (data: any) => void;
  setValidationErrors: (errors: any) => void;
  setIsFormModified: (modified: boolean) => void;
  setIsValidationSuccessful: (successful: boolean) => void;
  openConfirm: (type: string, message: string, yesCb: () => void) => void;
}

/**
 * Creates standardized navigation handlers for setup forms
 */
export const createNavigationHandlers = (config: NavigationConfig): NavigationHandlers => {
  const {
    navigate,
    location,
    isFormModified,
    isEditMode,
    originalFormData,
    defaultFormData,
    setFormData,
    setValidationErrors,
    setIsFormModified,
    setIsValidationSuccessful,
    openConfirm
  } = config;

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  const handleBack = () => {
    const basePath = getBasePath();
    const returnPath = (location as any)?.state?.returnPath ?? (location as any)?.returnPath;
    if (returnPath) {
      navigate(returnPath, { replace: true });
    } else if (window.history && (window.history.length > 1)) {
      navigate(-1);
    } else {
      navigate(`${basePath}/notification`, { replace: true });
    }
  };

  const handleCancel = () => {
    if (isFormModified) {
      openConfirm('cancel', 'Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?', () => handleBack());
    } else {
      handleBack();
    }
  };

  const handleReset = () => {
    if (isFormModified) {
      openConfirm('reset', 'Once clicked, it will revert all entered data. Do you want to continue?', () => {
        if (isEditMode && originalFormData) {
          setFormData(originalFormData);
        } else {
          setFormData(defaultFormData);
        }
        setValidationErrors({});
        setIsFormModified(false);
        setIsValidationSuccessful(false);
      });
    }
  };

  return {
    handleBack,
    handleCancel,
    handleReset
  };
};