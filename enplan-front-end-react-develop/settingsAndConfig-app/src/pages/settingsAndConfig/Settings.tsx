import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import FormHeader from 'commonApp/FormHeader';
import FormSection from 'commonApp/FormSection';
import SelectField from 'commonApp/SelectField';
import NotificationAlert from 'commonApp/NotificationAlert';
import {
  fetchTimeZones,
  fetchDateFormats,
  fetchTimeFormats,
  fetchLanguages,
  fetchCurrentSettings,
  type TimeZone,
  type DateFormat,
  type TimeFormat,
  type LanguagePreference
} from '../../services/dateTimeLanguageConfigFetchService';
import {
  saveDateTimeLanguageConfig,
  type DateTimeLanguageConfigDto
} from '../../services/dateTimeLanguageConfigSaveService';

interface FormData {
  timeZoneId: number | null;
  dateFormatId: number | null;
  timeFormatId: number | null;
  languagePreferenceId: number | null;
}

interface FormDataWithValues extends FormData {
  timeZone: string;
  dateFormat: string;
  timeFormat: string;
  languagePreference: string;
}

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Dropdown options
  const [timeZones, setTimeZones] = useState<TimeZone[]>([]);
  const [dateFormats, setDateFormats] = useState<DateFormat[]>([]);
  const [timeFormats, setTimeFormats] = useState<TimeFormat[]>([]);
  const [languages, setLanguages] = useState<LanguagePreference[]>([]);
  
  // Form state
  const [formData, setFormData] = useState<FormData>({
    timeZoneId: null,
    dateFormatId: null,
    timeFormatId: null,
    languagePreferenceId: null
  });
  
  // Original form data for reset
  const [originalFormData, setOriginalFormData] = useState<FormData>({
    timeZoneId: null,
    dateFormatId: null,
    timeFormatId: null,
    languagePreferenceId: null
  });
  
  // Track current config ID for update operations
  const [currentConfigId, setCurrentConfigId] = useState<number | undefined>(undefined);
  
  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Success notification (reuse NotificationAlert)
  const [successNotificationOpen, setSuccessNotificationOpen] = useState(false);

  // Confirmation dialog states (reuse NotificationAlert warning dialog)
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmType, setConfirmType] = useState<'reset' | 'cancel' | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string>('');
  
  // Get current form values for display
  const getCurrentFormValues = (): FormDataWithValues => {
    const timeZone = timeZones.find(tz => tz.id === formData.timeZoneId);
    const dateFormat = dateFormats.find(df => df.id === formData.dateFormatId);
    const timeFormat = timeFormats.find(tf => tf.id === formData.timeFormatId);
    const languagePreference = languages.find(lang => lang.id === formData.languagePreferenceId);
    
    return {
      ...formData,
      timeZone: timeZone?.timeZone ?? '',
      dateFormat: dateFormat?.dateFormat ?? '',
      timeFormat: timeFormat?.timeFormat ?? '',
      languagePreference: languagePreference?.languagePreference ?? ''
    };
  };
  
  // Check if form has been modified
  const isFormModified = useCallback(() => {
    return (
      formData.timeZoneId !== originalFormData.timeZoneId ||
      formData.dateFormatId !== originalFormData.dateFormatId ||
      formData.timeFormatId !== originalFormData.timeFormatId ||
      formData.languagePreferenceId !== originalFormData.languagePreferenceId
    );
  }, [formData, originalFormData]);
  
  // Format date example based on selected format
  const getDateExample = (format: string): string => {
    const now = new Date(2025, 7, 20); // August 20, 2025
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthName = monthNames[now.getMonth()];
    
    switch (format) {
      case 'YYYY/MM/DD':
        return `${year}/${month}/${day}`;
      case 'DD/MM/YYYY':
        return `${day}/${month}/${year}`;
      case 'MM/DD/YYYY':
        return `${month}/${day}/${year}`;
      case 'DD Mon YYYY':
        return `${day} ${monthName} ${year}`;
      case 'Mon DD, YYYY':
      case 'Mon DD YYYY':
        return `${monthName} ${day}, ${year}`;
      default:
        return '';
    }
  };
  
  // Format time example based on selected format
  const getTimeExample = (format: string): string => {
    const now = new Date();
    now.setHours(14, 35, 20); // 2:35:20 PM
    
    const hours24 = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    const hours12 = hours24 % 12 || 12;
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    const hours12Str = String(hours12).padStart(2, '0');
    
    switch (format) {
      case 'HH:mm (24-hour)':
        return `${String(hours24).padStart(2, '0')}:${minutes}`;
      case 'HH:mm:ss (24-hour with seconds)':
        return `${String(hours24).padStart(2, '0')}:${minutes}:${seconds}`;
      case 'hh:mm A (12-hour)':
        return `${hours12Str}:${minutes} ${ampm}`;
      case 'hh:mm:ss A (12-hour with seconds)':
        return `${hours12Str}:${minutes}:${seconds} ${ampm}`;
      default:
        return '';
    }
  };
  
  // Helper function to get base path
  const getBasePath = (): string => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const isAdminApp = pathSegments.includes('admin') && pathSegments.includes('settings-and-config');
    
    if (isAdminApp) {
      return '/admin/settings-and-config';
    } else if (pathSegments.includes('settings-and-config')) {
      return '/settings-and-config';
    } else {
      return '';
    }
  };
  
  // Fetch dropdown options
  useEffect(() => {
    const fetchOptions = async () => {
      setIsLoading(true);
      try {
        const [tzData, dfData, tfData, langData] = await Promise.all([
          fetchTimeZones(),
          fetchDateFormats(),
          fetchTimeFormats(),
          fetchLanguages()
        ]);
        
        setTimeZones(tzData);
        setDateFormats(dfData);
        setTimeFormats(tfData);
        setLanguages(langData);
        
        // Fetch current settings and set defaults
        const currentSettings = await fetchCurrentSettings();
        
        // Log all available time zones for debugging
        console.log('All available timezones:', tzData.map(tz => ({ id: tz.id, timeZone: tz.timeZone })));
        
        // Default values - India Standard Time, DD/MM/YYYY, 12-hour, English
        // Search for India Standard Time using multiple criteria (case-insensitive)
        // Prefer the exact India Standard Time label shown in the UI screenshot when available.
        const preferredLabel = '(UTC +05:30) India Standard Time – New Delhi';
        const normalize = (s: string) => (s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

        let defaultTimeZone = tzData.find(tz => normalize(tz.timeZone) === normalize(preferredLabel));

        if (!defaultTimeZone) {
          // Fallback: prefer explicit match for +05:30 or common India strings
          defaultTimeZone = tzData.find(tz => {
            const tzText = normalize(tz.timeZone);
            if (tzText.includes('+05:30')) return true;
            if (tzText.includes('india standard time')) return true;
            if (tzText.includes('india') || tzText.includes('new delhi') || tzText.includes('delhi')) return true;
            return false;
          });
        }
        const defaultDateFormat = dfData.find(df => df.dateFormat === 'DD/MM/YYYY');
        const defaultTimeFormat = tfData.find(tf => tf.timeFormat === 'hh:mm A (12-hour)' || tf.timeFormat.includes('12-hour'));
        const defaultLanguage = langData.find(lang => lang.languagePreference === 'English');
        
        console.log('Default timezone found:', defaultTimeZone);
        console.log('Current settings from DB:', currentSettings);
        
        if (currentSettings) {
          // Store the config ID for update operations
          if (currentSettings.id) {
            setCurrentConfigId(currentSettings.id);
          }

          const initialData: FormData = {
            // Default Time Zone to India Standard Time if not set
            timeZoneId: currentSettings.timeZoneId ?? defaultTimeZone?.id ?? tzData[0]?.id ?? null,
            // Default Date Format to DD/MM/YYYY
            dateFormatId: currentSettings.dateFormatId ?? defaultDateFormat?.id ?? dfData[0]?.id ?? null,
            // Default Time Format to 12-hour
            timeFormatId: currentSettings.timeFormatId ?? defaultTimeFormat?.id ?? tfData[0]?.id ?? null,
            // Default Language to English
            languagePreferenceId: currentSettings.languagePreferenceId ?? defaultLanguage?.id ?? langData[0]?.id ?? null
          };
          setFormData(initialData);
          setOriginalFormData(initialData);
        } else {
          // Set default values if no configuration exists
          const defaultData: FormData = {
            timeZoneId: defaultTimeZone?.id ?? tzData[0]?.id ?? null,
            dateFormatId: defaultDateFormat?.id ?? dfData[0]?.id ?? null,
            timeFormatId: defaultTimeFormat?.id ?? tfData[0]?.id ?? null,
            languagePreferenceId: defaultLanguage?.id ?? langData[0]?.id ?? null
          };
          
          setFormData(defaultData);
          setOriginalFormData(defaultData);
        }
      } catch (error) {
        console.error('Error fetching options:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchOptions();
  }, []);
  
  // Handle field changes
  const handleTimeZoneChange = (value: string) => {
    const selected = timeZones.find(tz => tz.timeZone === value);
    if (selected) {
      setFormData(prev => ({ ...prev, timeZoneId: selected.id }));
    }
  };
  
  const handleDateFormatChange = (value: string) => {
    const selected = dateFormats.find(df => df.dateFormat === value);
    if (selected) {
      setFormData(prev => ({ ...prev, dateFormatId: selected.id }));
    }
  };
  
  const handleTimeFormatChange = (value: string) => {
    const selected = timeFormats.find(tf => tf.timeFormat === value);
    if (selected) {
      setFormData(prev => ({ ...prev, timeFormatId: selected.id }));
    }
  };
  
  const handleLanguageChange = (value: string) => {
    const selected = languages.find(lang => lang.languagePreference === value);
    if (selected) {
      setFormData(prev => ({ ...prev, languagePreferenceId: selected.id }));
    }
  };
  
  // Handle reset
  const openConfirm = (type: 'reset' | 'cancel'): void => {
    if (type === 'reset') {
      setConfirmMessage('Once clicked, it will revert all entered data. Do you want to continue?');
    } else if (type === 'cancel') {
      setConfirmMessage('Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?');
    }
    setConfirmType(type);
    setConfirmOpen(true);
  };

  const closeConfirm = (): void => {
    setConfirmOpen(false);
    setConfirmType(null);
  };

  const performReset = (): void => {
    setFormData({ ...originalFormData });
  };

  const handleConfirmYes = (): void => {
    if (confirmType === 'reset') {
      performReset();
      closeConfirm();
    } else if (confirmType === 'cancel') {
      const basePath = getBasePath();
      navigate(`${basePath}/authentication`);
      closeConfirm();
    }
  };

  const handleConfirmNo = (): void => {
    closeConfirm();
  };

  const handleReset = () => {
    // Reset enabled only when modified, but double-guard here
    if (isFormModified()) {
      openConfirm('reset');
      return;
    }
    performReset();
  };
  
  // Handle cancel
  const handleCancel = () => {
    const basePath = getBasePath();
    // Cancel always enabled; warn only when modified
    if (isFormModified()) {
      openConfirm('cancel');
      return;
    }
    navigate(`${basePath}/authentication`);
  };
  
  // Handle save
  const handleSave = async () => {
    if (!formData.timeZoneId || !formData.dateFormatId || !formData.timeFormatId || !formData.languagePreferenceId) {
      return;
    }
    
    setIsSaving(true);
    try {
      const dto: DateTimeLanguageConfigDto = {
        id: currentConfigId, // Include ID for update operations
        timeZoneId: formData.timeZoneId,
        dateFormatId: formData.dateFormatId,
        timeFormatId: formData.timeFormatId,
        languagePreferenceId: formData.languagePreferenceId
      };
      
      const result = await saveDateTimeLanguageConfig(dto);
      
      // Update the config ID if this was a new record
      if (result.success && !currentConfigId && result.data?.id) {
        setCurrentConfigId(result.data.id);
      }
      
      if (result.success) {
        // Update original form data to reflect saved state
        setOriginalFormData({ ...formData });
        // Show success notification on Submit
        setSuccessNotificationOpen(true);
      } else {
        console.error('Save failed:', result.message);
        // You can add error notification here
      }
    } catch (error) {
      console.error('Error saving configuration:', error);
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoading) {
    return (
      <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#FAFAF9' }}>
        <FormHeader
          title="Settings & Configuration"
          onReset={handleReset}
          onCancel={handleCancel}
          onSave={handleSave}
          onNext={handleSave}
          showBackButton={false}
          showResetButton={true}
          showCancelButton={true}
          showSaveButton={true}
          showNextButton={true}
          isFormModified={isFormModified()}
          isSaveLoading={isSaving}
          // Per requirement: Save button should always be disabled on this page
          isSaveDisabled={true}
          resetButtonText="Reset"
          cancelButtonText="Cancel"
          saveButtonText="Save"
          useSubmitIcon={true}
          submitButtonText="Submit"
          isNextDisabled={isSaving}
        />

        <Box sx={{ flex: 1, overflow: 'auto', padding: '12px' }}>
          {/* Empty content while loading - intentionally no Loading text */}
          <Box
            sx={{
              backgroundColor: '#FFFFFF',
              borderRadius: '4px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          />
        </Box>
      </Box>
    );
  }
  
  const currentValues = getCurrentFormValues();
  const modified = isFormModified();
  
  // Get dropdown option arrays
  const timeZoneOptions = timeZones.map(tz => tz.timeZone);
  const dateFormatOptions = dateFormats.map(df => df.dateFormat);
  const timeFormatOptions = timeFormats.map(tf => tf.timeFormat);
  const languageOptions = languages.map(lang => lang.languagePreference);
  
  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#FAFAF9' }}>
      <FormHeader
        title="Settings & Configuration"
        onReset={handleReset}
        onCancel={handleCancel}
        onSave={handleSave}
        onNext={handleSave}
        showBackButton={false}
        showResetButton={true}
        showCancelButton={true}
        showSaveButton={true}
        showNextButton={true}
        isFormModified={modified}
        isSaveLoading={isSaving}
        // Per requirement: Save button should always be disabled on this page
        isSaveDisabled={true}
        resetButtonText="Reset"
        cancelButtonText="Cancel"
        saveButtonText="Save"
        useSubmitIcon={true}
        submitButtonText="Submit"
        isNextDisabled={isSaving}
      />
      
      <Box sx={{ flex: 1, overflow: 'auto', padding: '12px' }}>
        {/* White Container */}
        <Box
          sx={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          {/* Date & Time Format Section */}
          <FormSection title="Date & Time Format" marginBottom={0} titleMarginBottom={0.5}>
            <Typography
              sx={{
                fontFamily: "'Inter18pt-Regular', 'Inter 18pt', sans-serif",
                fontWeight: 400,
                fontSize: '12px',
                color: '#5F6368',
                mb: 2
              }}
            >
              Select your preferred date, time, and time zone format
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'row', gap: '24px', flexWrap: 'wrap' }}>
              <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                <SelectField
                  label="Time Zone"
                  value={currentValues.timeZone}
                  onChange={handleTimeZoneChange}
                  options={timeZoneOptions}
                  required={true}
                  placeholder="Select time zone"
                />
              </Box>
              
              <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                <SelectField
                  label="Date Format"
                  value={currentValues.dateFormat}
                  onChange={handleDateFormatChange}
                  options={dateFormatOptions}
                  required={true}
                  placeholder="Select date format"
                />
                {currentValues.dateFormat && (
                  <Typography
                    sx={{
                      fontFamily: "'Inter18pt-Regular', 'Inter 18pt', sans-serif",
                      fontWeight: 400,
                      fontSize: '12px',
                      color: '#5F6368',
                      mt: 0.5,
                      ml: 1
                    }}
                  >
                    {currentValues.dateFormat} → Example: {getDateExample(currentValues.dateFormat)}
                  </Typography>
                )}
              </Box>
              
              <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
                <SelectField
                  label="Time Format"
                  value={currentValues.timeFormat}
                  onChange={handleTimeFormatChange}
                  options={timeFormatOptions}
                  required={true}
                  placeholder="Select time format"
                />
                {currentValues.timeFormat && (
                  <Typography
                    sx={{
                      fontFamily: "'Inter18pt-Regular', 'Inter 18pt', sans-serif",
                      fontWeight: 400,
                      fontSize: '12px',
                      color: '#8F8E8B',
                      mt: 0.5,
                      ml: 1
                    }}
                  >
                    {currentValues.timeFormat} → Example: {getTimeExample(currentValues.timeFormat)}
                  </Typography>
                )}
              </Box>
            </Box>
          </FormSection>
          
          <Box sx={{
            width: '100%',
            height: '1px',
            background: 'repeating-linear-gradient(to right, transparent, transparent 4px, #e0e0e0 4px, #e0e0e0 8px)',
            margin: '18px 0',
            flexShrink: 0,
            marginLeft: '-3px',
            marginRight: '0px',
            alignSelf: 'stretch'
          }} />
          
          {/* Language Preference Section */}
          <FormSection title="Language Preference" marginBottom={0} titleMarginBottom={0.5}>
            <Typography
              sx={{
                fontFamily: "'Inter18pt-Regular', 'Inter 18pt', sans-serif",
                fontWeight: 400,
                fontSize: '12px',
                color: '#5F6368',
                mb: 2
              }}
            >
              Select your default language for the interface
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'row', gap: '24px', flexWrap: 'wrap' }}>
              <Box
                sx={{
                  flex: '1 1 300px',
                  minWidth: '250px',
                  // Match the Date/Time row's single-column width (one of three columns)
                  maxWidth: 'calc((100% - 48px) / 3)',
                }}
              >
                <SelectField
                  label="Default Language"
                  value={currentValues.languagePreference}
                  onChange={handleLanguageChange}
                  options={languageOptions}
                  required={true}
                  placeholder="Select language"
                />
              </Box>
            </Box>
          </FormSection>
        </Box>
      </Box>

      {/* Confirmation Dialog (Reset/Cancel) */}
      <NotificationAlert
        open={confirmOpen}
        variant="warning"
        title="Warning – Action Required"
        message={confirmMessage}
        onClose={handleConfirmNo}
        actions={[
          { label: 'No', onClick: handleConfirmNo, emphasis: 'secondary' },
          { label: 'Yes', onClick: handleConfirmYes, emphasis: 'primary' },
        ]}
      />

      {/* Success Notification (Submit) */}
      <NotificationAlert
        open={successNotificationOpen}
        variant="success"
        message="Settings saved successfully."
        onClose={() => setSuccessNotificationOpen(false)}
      />
    </Box>
  );
};

export default Settings;



























