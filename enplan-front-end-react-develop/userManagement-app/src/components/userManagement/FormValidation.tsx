import { validateRequiredFields as validateRequiredFieldsUtil, validateArrayFields, validateFormats, validateEmail, validatePhoneNumber, validatePhoneNumberLength, validateAlphanumeric, validateMaxLength } from '../../utils/formValidationUtils';
import type { UserFormData } from '../../types/UserFormData';
import { PHONE_NUMBER_REQUIRED, PHONE_NUMBER_NUMERIC, PHONE_NUMBER_LENGTH, EMAIL_REQUIRED, EMAIL_INVALID, REQUIRED_FIELD, MAX_LENGTH_FIELD } from 'commonApp/validationMessages';

interface FormValidationProps {
  activeTab: number;
  formData: UserFormData;
  validationErrors: Record<string, string>;
  setValidationErrors: (errors: Record<string, string>) => void;
}

export const useFormValidation = ({
  activeTab,
  formData,
  validationErrors,
  setValidationErrors
}: FormValidationProps) => {
  const validateCurrentTab = (errors: Record<string, string>): void => {
    if (activeTab === 0) {
      const requiredFields = [
        { field: 'firstName', message: REQUIRED_FIELD('First Name') },
        { field: 'lastName', message: REQUIRED_FIELD('Last Name') },
        { field: 'phoneNumber', message: PHONE_NUMBER_REQUIRED },
        { field: 'role', message: REQUIRED_FIELD('Role') },
        { field: 'department', message: REQUIRED_FIELD('Department') },
        { field: 'emailId', message: EMAIL_REQUIRED }
      ];

      validateRequiredFieldsUtil(formData, requiredFields, errors);

      if (!formData.selfReporting) {
        if (!formData.reportingManager) errors.reportingManager = REQUIRED_FIELD('Reporting Manager');
        // Dotted Line Manager/Project Manager is optional - no validation required
      }

      const formatValidations = [
        { field: 'firstName', validator: validateAlphanumeric, message: 'No Special characters allowed' },
        { field: 'firstName', validator: (value: string) => validateMaxLength(value, 100), message: MAX_LENGTH_FIELD('First Name', 100) },
        { field: 'lastName', validator: validateAlphanumeric, message: 'No Special characters allowed' },
        { field: 'lastName', validator: (value: string) => validateMaxLength(value, 100), message: MAX_LENGTH_FIELD('Last Name', 100) },
        { field: 'phoneNumber', validator: validatePhoneNumber, message: PHONE_NUMBER_NUMERIC },
        { field: 'phoneNumber', validator: validatePhoneNumberLength, message: PHONE_NUMBER_LENGTH },
        { field: 'emailId', validator: validateEmail, message: EMAIL_INVALID }
      ];
      validateFormats(formData, formatValidations, errors);
    } else if (activeTab === 1) {
      const requiredArrayFields = [
        { field: 'regions', message: REQUIRED_FIELD('Regions') },
        { field: 'countries', message: REQUIRED_FIELD('Countries') },
        { field: 'divisions', message: REQUIRED_FIELD('Divisions') },
        { field: 'groups', message: REQUIRED_FIELD('Groups') },
        { field: 'departments', message: REQUIRED_FIELD('Departments') },
        { field: 'classes', message: REQUIRED_FIELD('Classes') },
        { field: 'subClasses', message: REQUIRED_FIELD('Sub Classes') }
      ];
      validateArrayFields(formData, requiredArrayFields, errors);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    validateCurrentTab(errors);
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const isFormValid = () => {
    if (activeTab === 0) {
      return !!(formData.firstName?.trim() && formData.lastName?.trim() && formData.phoneNumber?.trim() && 
                formData.role && formData.department && formData.emailId?.trim() && 
                (formData.selfReporting ? true : formData.reportingManager));
    } else if (activeTab === 1) {
      return !!((formData.regions && formData.regions.length > 0) && (formData.countries && formData.countries.length > 0) && 
                (formData.divisions && formData.divisions.length > 0) && (formData.groups && formData.groups.length > 0) && 
                (formData.departments && formData.departments.length > 0) && (formData.classes && formData.classes.length > 0) && 
                (formData.subClasses && formData.subClasses.length > 0));
    }
    return false;
  };

  const getErrorProps = (field: keyof UserFormData) => ({
    error: !!validationErrors[field],
    errorMessage: validationErrors[field]
  });

  return {
    validateForm,
    isFormValid,
    getErrorProps,
    validateCurrentTab
  };
};

export default useFormValidation;
