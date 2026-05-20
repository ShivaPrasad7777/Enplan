import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { Box, List, ListItemText } from '@mui/material';
import ListItemButton from '@mui/material/ListItemButton';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import FieldWithHelpIcon from '../../components/settingsAndConfig/FieldWithHelpIcon';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';
import { settingsAndConfigStyles } from '../../constants/settingsAndConfigConstants';
import GridStyles from '../../components/grid/GridStyles';
import NotificationAlerts from '../../components/settingsAndConfig/NotificationAlerts';

// import save service
import { saveSystemNotification } from '../../services/systemNotificationSaveService';
import { saveNotificationType } from '../../services/notificationTypeSaveService';
import { fetchNotificationTypes } from '../../store/Reducers/notificationTypeSlice';
import type { RootState } from '../../store/configureStore';
import { fetchSystemNotificationsFromApi} from '../../services/systemNotificationFetchService';
import useConfirmDialog from '../../hooks/useConfirmDialog';
import useValidationNotification from '../../hooks/useValidationNotification';
const ReusableTooltip = React.lazy(() => import('commonApp/ReusableTooltip'));

// Module federation components
const FormHeader = React.lazy(() => import('commonApp/FormHeader'));
const FormSection = React.lazy(() => import('commonApp/FormSection'));
const SelectField = React.lazy(() => import('commonApp/SelectField'));
const MultiSelectField = React.lazy(() => import('commonApp/MultiSelectField'));
const TextField = React.lazy(() => import('commonApp/TextField'));
const CustomCheckbox = React.lazy(() => import('commonApp/CustomCheckbox'));

const frequencyOptions = ['Instant', 'Hourly', 'Daily', 'Weekly', 'Monthly'];

const daysList = [
  { value: 'Monday', label: 'Monday' },
  { value: 'Tuesday', label: 'Tuesday' },
  { value: 'Wednesday', label: 'Wednesday' },
  { value: 'Thursday', label: 'Thursday' },
  { value: 'Friday', label: 'Friday' },
  { value: 'Saturday', label: 'Saturday' },
  { value: 'Sunday', label: 'Sunday' },
];
const daysOptionsLabels = daysList.map(d => d.label);

const timePlaceholder = 'Select Time of Delivery';

type LocationState = { editMode?: boolean; returnPath?: string };

const ConfigureSystemNotification: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const params = useParams<{ notificationTypeId: string }>();
  const notificationTypeId = params.notificationTypeId;
  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);
  const notificationType = (notificationTypes ?? []).find(nt => String(nt.id) === String(notificationTypeId));

  const location = useLocation();

  // Router-provided state (e.g. { editMode: true, returnPath: '/...' })
  // Use this to determine whether the page is opened for editing/viewing.
  const locationState = (location.state ?? {}) as LocationState;
  const isEditMode = locationState?.editMode === true;

  const [frequency, setFrequency] = useState<string>('');
  const [enablePush, setEnablePush] = useState<boolean>(false);
  const [timeOfDelivery, setTimeOfDelivery] = useState<string>('');
  const [daysOfDelivery, setDaysOfDelivery] = useState<string[]>([]);

  const [hour12, setHour12] = useState<number>(12);
  const [minute, setMinute] = useState<number>(0);
  const [second, setSecond] = useState<number>(0);
  const [ampm, setAmpm] = useState<'AM' | 'PM'>('AM');

  const [isModified, setIsModified] = useState(false);
  const [isLoadingEditData, setIsLoadingEditData] = useState(false);
  const [loadedRecordId, setLoadedRecordId] = useState<string | undefined>(undefined);
 
  const { confirmOpen, confirmMessage, openConfirm, handleConfirmYes, handleConfirmNo } = useConfirmDialog();
  const { validationNotification, showSuccess, close } = useValidationNotification();
  
  const initialValuesRef = useRef<{ frequency: string; enablePush: boolean; timeOfDelivery: string; daysOfDelivery: string[] } | null>(null);
  const isInitialMount = useRef(true);
  const [showTimePicker, setShowTimePicker] = useState(false);
  // Which picker column is the current keyboard target: 0=hour,1=min,2=sec,3=ampm
  const [pickerFocusedColumn, setPickerFocusedColumn] = useState<number>(0);
  // Whether the user explicitly chose each column (used for center highlight behavior)
  const [hourChosen, setHourChosen] = useState(false);
  const [minuteChosen, setMinuteChosen] = useState(false);
  const [secondChosen, setSecondChosen] = useState(false);
  const [ampmChosen, setAmpmChosen] = useState(false);
  


  const isUpdatingFromSpinner = useRef(false);
  const timeFieldRef = useRef<HTMLDivElement | null>(null);
  const exampleTextRef = useRef<HTMLDivElement | null>(null);
  const timePickerRef = useRef<HTMLDivElement | null>(null);

  const hourListRef = useRef<HTMLDivElement | null>(null);
  const minuteListRef = useRef<HTMLDivElement | null>(null);
  const secondListRef = useRef<HTMLDivElement | null>(null);
  const ampmListRef = useRef<HTMLDivElement | null>(null);
  
  // Refs to track current state values for event handlers
  const hour12Ref = useRef(hour12);
  const minuteRef = useRef(minute);
  const secondRef = useRef(second);
  const ampmRef = useRef(ampm);
  
  // Refs to track current increment/decrement functions
  const incHourRef = useRef<() => void>();
  const decHourRef = useRef<() => void>();
  const incMinuteRef = useRef<() => void>();
  const decMinuteRef = useRef<() => void>();
  const incSecondRef = useRef<() => void>();
  const decSecondRef = useRef<() => void>();
  const incAmpmRef = useRef<() => void>();
  const decAmpmRef = useRef<() => void>();
  const toggleAmpmRef = useRef<() => void>();
  
  // Throttle ref to prevent excessive updates during continuous key press
  const keyThrottleRef = useRef<number | null>(null);
  
  // Update refs whenever state changes
  hour12Ref.current = hour12;
  minuteRef.current = minute;
  secondRef.current = second;
  ampmRef.current = ampm;
  
  const ITEM_HEIGHT = 32;
  const COLUMN_WIDTH = 72;
  // When the picker opens, shift it up by 4px so the selected item is perfectly centered in the input field 
  // Small vertical offset applied so the center item visually lines up with the input
  const PICKER_TRANSLATE = 'translateY(-4px)';

  // Small helper to render a picker column (hours/minutes/seconds/ampm)
  // Re-usable rendering for the 3-row visible window used by each column
 // Uses the same List/ListItemButton structure for all columns, with styling variations based on whether the item is selected and whether the user has explicitly chosen a value in that column 
  const renderPickerColumn = (items: Array<number | string>, onSelect: (v: any) => void, listRef: React.RefObject<HTMLDivElement | null>, onWheel?: (e: WheelEvent) => void, translateY?: string, centerActive: boolean = false, columnIndex: number = -1) => (
    <Box onMouseEnter={() => { if (columnIndex >= 0) setPickerFocusedColumn(columnIndex); }} onClick={() => { if (columnIndex >= 0) setPickerFocusedColumn(columnIndex); }} sx={{ display: 'flex', alignItems: 'flex-start', backgroundColor: 'transparent', width: COLUMN_WIDTH, ...(translateY ? { transform: translateY } : {}) }}>
      {/* scroll container: wheel events are delegated to callers to increment/decrement values */}
      <Box ref={listRef} onWheel={onWheel as any} sx={{ width: '100%', height: ITEM_HEIGHT * 3, overflow: 'hidden', p: 0, bgcolor: 'transparent', pr: 0 }}>
      {/* Render a 3-row list with the previous, current, and next items. */}
        <List dense sx={{ py: 0, display: 'grid', gridTemplateRows: `${ITEM_HEIGHT}px ${ITEM_HEIGHT}px ${ITEM_HEIGHT}px`, rowGap: '0px', boxSizing: 'border-box' }}>
          {items.map((val, idx) => {
            const hasValue = val !== '' && val !== undefined && val !== null;
            const itemKey = hasValue ? `p-${val}` : `p-idx-${idx}`;
            // For display, show the value if present; otherwise show an empty string to maintain layout. The item is only interactive if it has a valid value 
            const displayVal = val;
            const displayVisible = displayVal !== '' && displayVal !== undefined && displayVal !== null;
              return (
            <ListItemButton
              key={itemKey}
              onClick={() => displayVisible && onSelect(val)}
              sx={{
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: ITEM_HEIGHT,
                height: ITEM_HEIGHT,
                px: 0,
                py: 0,
                fontWeight: idx === 1 ? 600 : 400,
                color: (idx === 1 && centerActive) ? '#495057' : '#7f7f7f',
                borderRadius: 1,
                backgroundColor: 'transparent',
                boxShadow: 'none',
                // Only make the item interactive if it has a valid value 
                pointerEvents: displayVisible ? 'auto' : 'none',
                boxSizing: 'border-box',
                '&:hover': { backgroundColor: 'transparent' },
                '&.Mui-focusVisible': { backgroundColor: 'transparent' },
                '&.Mui-selected': { backgroundColor: 'transparent' },
                '&:hover .itemInner': { bgcolor: '#eef3f7' }
              }}
            >
              {/* The inner Box allows us to apply the center highlight only to the middle item, and only when the user has explicitly chosen a value in that column */}
              <Box className="itemInner" sx={{ px: '8px', py: 0, height: ITEM_HEIGHT, borderRadius: 1, bgcolor: (idx === 1 && centerActive) ? '#f6f7f9' : 'transparent', transition: 'background-color 120ms linear', display: 'flex', alignItems: 'center', minWidth: 44, justifyContent: 'center' }}>
                <ListItemText primary={typeof displayVal === 'number' ? displayVal.toString().padStart(2, '0') : displayVal} sx={{ fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', p: 0, m: 0, '& .MuiTypography-root': { fontSize: '12px', lineHeight: `${ITEM_HEIGHT}px`, fontFamily: 'Inter, "Inter Regular", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', visibility: displayVisible ? 'visible' : 'hidden' } }} />
              </Box>
            </ListItemButton>
            );
          })}
        </List>
      </Box>
    </Box>
  );

  const updateTimeFromSpinner = useCallback((h: number, m: number, s: number, a: 'AM' | 'PM') => {
    isUpdatingFromSpinner.current = true;
    const pad = (n: number) => n.toString().padStart(2, '0');
    const timeString = `${pad(h)}:${pad(m)}:${pad(s)} ${a}`;
    setTimeOfDelivery(timeString);
    // When spinner programmatically updates the field, mark all columns as chosen
    setHourChosen(true);
    setMinuteChosen(true);
    setSecondChosen(true);
    setAmpmChosen(true);
    setTimeout(() => { isUpdatingFromSpinner.current = false; }, 0);
  }, []);

  // Parse a time string into hour/minute/second and AM/PM parts.
  const parseTimeString = useCallback((t: string) => {
    if (!t) return null;
    const trimmed = t.trim();

    // Try 12-hour with AM/PM: e.g. 10:30:00 AM
    const re12 = /(\d{1,2}):(\d{2}):(\d{2})\s?(AM|PM)?/i;
    const exec12 = re12.exec(trimmed);
    if (exec12) {
      const hh = parseInt(exec12[1], 10);
      const mm = parseInt(exec12[2], 10);
      const ss = parseInt(exec12[3], 10);
      const ampmPart = (exec12[4] || 'AM').toUpperCase() as 'AM' | 'PM';
      return { hh, mm, ss, ampm: ampmPart };
    }

    // Fallback: 24-hour format HH:MM:SS
    const re24 = /^(?:[01]?\d|2[0-3]):[0-5]\d:[0-5]\d$/;
    if (re24.test(trimmed)) {
      const parts = trimmed.split(':');
      const hh24 = parseInt(parts[0], 10);
      const mm = parseInt(parts[1], 10);
      const ss = parseInt(parts[2], 10);
      const isPM = hh24 >= 12;
      const hour12Val = hh24 % 12 === 0 ? 12 : hh24 % 12;
      return { hh: hour12Val, mm, ss, ampm: isPM ? 'PM' : 'AM' };
    }

    return null;
  }, []);

  // Convert database time format to display format (12-hour with AM/PM)
  const formatTimeForDisplay = useCallback((t: string) => {
    if (!t) return '';
    const parsed = parseTimeString(t);
    if (!parsed) return t; // Return original if parsing fails
    
    const { hh, mm, ss, ampm } = parsed;
    const hhStr = hh.toString().padStart(2, '0');
    const mmStr = mm.toString().padStart(2, '0');
    const ssStr = ss.toString().padStart(2, '0');
    return `${hhStr}:${mmStr}:${ssStr} ${ampm}`;
  }, [parseTimeString]);

  useEffect(() => {
    if (isUpdatingFromSpinner.current) return;
    if (!timeOfDelivery) {
      setHour12(12);
      setMinute(0);
      setSecond(0);
      setAmpm('AM');
      return;
    }

    const parsed = parseTimeString(timeOfDelivery);
    if (parsed) {
      setHour12(parsed.hh);
      setMinute(parsed.mm);
      setSecond(parsed.ss);
      setAmpm(parsed.ampm as 'AM' | 'PM');
      // When user manually edits the time field, mark all columns as chosen to show the center highlight 
      setHourChosen(true);
      setMinuteChosen(true);
      setSecondChosen(true);
      setAmpmChosen(true);
    }
  }, [timeOfDelivery, parseTimeString]);

  // Compute `isModified` by comparing current values with initial loaded values.
  // This avoids cases where loading saved values briefly flips the modified state.
  useEffect(() => {
    if (isInitialMount.current) { isInitialMount.current = false; return; }
    if (isLoadingEditData) { return; }

    const initial = initialValuesRef.current;
    if (!initial) {
      // If no initial values (new record), treat any filled fields as modified
      const anyFilled = !!(frequency || enablePush || timeOfDelivery || (daysOfDelivery && daysOfDelivery.length > 0));
      setIsModified(anyFilled);
      return;
    }

    const daysEqual = Array.isArray(initial.daysOfDelivery) && Array.isArray(daysOfDelivery) && initial.daysOfDelivery.length === daysOfDelivery.length && initial.daysOfDelivery.every(d => daysOfDelivery.includes(d));
    const equal = initial.frequency === frequency && initial.enablePush === enablePush && initial.timeOfDelivery === timeOfDelivery && daysEqual;
    setIsModified(!equal);
  }, [frequency, enablePush, timeOfDelivery, daysOfDelivery, isLoadingEditData]);

  // Load existing system notification when in view or edit mode
  useEffect(() => {
    const loadIfViewMode = async () => {
      if (!notificationTypeId) return;
      setIsLoadingEditData(true);
      try {
        const data = await fetchSystemNotificationsFromApi();
        if (Array.isArray(data) && data.length > 0) {
            const model = data[0];
            // `fetchSystemNotificationsFromApi` returns a mapped model with these field names
            // Convert time from database format (24-hour) to display format (12-hour with AM/PM)
            const formattedTime = formatTimeForDisplay(model.timeOfDelivery ?? '12:00:00 AM');
            const iv = {
              frequency: model.frequency ?? 'daily',
              enablePush: model.enablePush ?? false,
              timeOfDelivery: formattedTime,
              daysOfDelivery: Array.isArray(model.daysOfDelivery) ? model.daysOfDelivery : [],
            };
            initialValuesRef.current = iv;
            setFrequency(iv.frequency);
            setEnablePush(iv.enablePush);
            setTimeOfDelivery(iv.timeOfDelivery);
            setDaysOfDelivery(iv.daysOfDelivery);
            setLoadedRecordId(String(model.id ?? ''));
          }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('Failed to load system notification for view/edit', e);
      } finally {
        setIsLoadingEditData(false);
      }
    };

    void loadIfViewMode();
  }, [location.state, notificationTypeId, formatTimeForDisplay]);

  // Determine if this page is opened as a read-only view
  const pathName = window.location.pathname || '';
  const isViewMode = pathName.includes('/view');
  const isReadOnlyView = isViewMode && !isEditMode;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (timePickerRef.current && !timePickerRef.current.contains(event.target as Node) && timeFieldRef.current && !timeFieldRef.current.contains(event.target as Node)) {
        setShowTimePicker(false);
      }
    };
    if (showTimePicker) { document.addEventListener('mousedown', handleClickOutside); return () => document.removeEventListener('mousedown', handleClickOutside); }
  }, [showTimePicker]);

  // Ensure arrow keys work even if focus isn't on the input wrapper
  useEffect(() => {
    // Global key handler: single source of truth for horizontal navigation and
    // vertical adjustments when the picker is open. Using requestAnimationFrame
    // to throttle updates prevents infinite loop during continuous key press.
    const handleKeyDownGlobal = (e: KeyboardEvent) => {
      if (!showTimePicker) return;
      const key = e.key;

      // Block deletion from the read-only picker input
      if (key === 'Backspace' || key === 'Delete') {
        e.preventDefault();
        return;
      }

      // ArrowDown moves down the list (increment), ArrowUp moves up (decrement) — matches wheel behavior
      // Throttle with requestAnimationFrame to prevent excessive setState calls
      if (key === 'ArrowDown') { 
        e.preventDefault(); 
        if (keyThrottleRef.current !== null) return; // Skip if already scheduled
        keyThrottleRef.current = requestAnimationFrame(() => {
          if (pickerFocusedColumn === 0) incHourRef.current?.();
          else if (pickerFocusedColumn === 1) incMinuteRef.current?.();
          else if (pickerFocusedColumn === 2) incSecondRef.current?.();
          else if (pickerFocusedColumn === 3) incAmpmRef.current?.();
          keyThrottleRef.current = null;
        });
        return; 
      }
      if (key === 'ArrowUp') { 
        e.preventDefault(); 
        if (keyThrottleRef.current !== null) return; // Skip if already scheduled
        keyThrottleRef.current = requestAnimationFrame(() => {
          if (pickerFocusedColumn === 0) decHourRef.current?.();
          else if (pickerFocusedColumn === 1) decMinuteRef.current?.();
          else if (pickerFocusedColumn === 2) decSecondRef.current?.();
          else if (pickerFocusedColumn === 3) decAmpmRef.current?.();
          keyThrottleRef.current = null;
        });
        return; 
      }

      // Horizontal navigation (wraps around columns)
      if (key === 'ArrowLeft') { e.preventDefault(); setPickerFocusedColumn((c) => (c === 0 ? 3 : c - 1)); return; }
      if (key === 'ArrowRight') { e.preventDefault(); setPickerFocusedColumn((c) => (c === 3 ? 0 : c + 1)); return; }

      // Enter confirms AM/PM selection and closes the picker
      if (key === 'Enter' && pickerFocusedColumn === 3) { e.preventDefault(); toggleAmpmRef.current?.(); setShowTimePicker(false); }
    };
    if (showTimePicker) { 
      document.addEventListener('keydown', handleKeyDownGlobal); 
      return () => {
        document.removeEventListener('keydown', handleKeyDownGlobal);
        // Cancel any pending animation frame on cleanup
        if (keyThrottleRef.current !== null) {
          cancelAnimationFrame(keyThrottleRef.current);
          keyThrottleRef.current = null;
        }
      };
    }
  }, [showTimePicker, pickerFocusedColumn]);

  // When the time picker opens or selection changes, ensure the lists
  // scroll so the selected item is centered (3-item visible window).
  useEffect(() => {
    if (!showTimePicker) return;
    const ROW_GAP = 2; // px gap used in List grid
    const centerOffset = ITEM_HEIGHT + ROW_GAP; // include gap so selected row is centered

    const scrollToIndex = (ref: React.RefObject<HTMLDivElement | null>, index: number) => {
      const el = ref.current;
      if (!el) return;
      const step = ITEM_HEIGHT + ROW_GAP;
      const target = Math.max(0, index * step - centerOffset);
      el.scrollTop = target;
    };

    // hours array is 1..12 so index = hour12 - 1
    scrollToIndex(hourListRef, Math.max(0, hour12 - 1));
    scrollToIndex(minuteListRef, Math.max(0, minute));
    scrollToIndex(secondListRef, Math.max(0, second));
    // AM/PM visible list always has selected at index 1
    scrollToIndex(ampmListRef, 1);
  }, [showTimePicker, hour12, minute, second]);

  const handleBack = useCallback(() => {
    const basePath = window.location.pathname.includes('/admin/settings-and-config') ? '/admin/settings-and-config' : '/settings-and-config';
    const locState = (location.state || {}) as LocationState;
    const returnPath = locState?.returnPath;
    if (returnPath) {
      navigate(returnPath, { replace: true });
    } else if (window.history && (window.history.length > 1)) {
      navigate(-1);
    } else {
      navigate(`${basePath}/notification`, { replace: true });
    }
  }, [navigate, location]);

  const handleReset = useCallback(() => {
    if (!isModified) return;

    openConfirm('reset', 'Once clicked, it will revert all entered data. Do you want to continue?', () => {
      const iv = initialValuesRef.current;
      if (iv) {
        setFrequency(iv.frequency ?? 'daily');
        setEnablePush(iv.enablePush ?? false);
        setTimeOfDelivery(iv.timeOfDelivery ?? '12:00:00 AM');
        setDaysOfDelivery(iv.daysOfDelivery ?? []);
        const parsed = parseTimeString(iv.timeOfDelivery ?? '');
        if (parsed) {
          setHour12(parsed.hh);
          setMinute(parsed.mm);
          setSecond(parsed.ss);
          setAmpm(parsed.ampm as 'AM' | 'PM');
        } else {
          setHour12(12); setMinute(0); setSecond(0); setAmpm('AM');
        }
      } else {
        setFrequency('');
        setEnablePush(false);
        setTimeOfDelivery('');
        setDaysOfDelivery([]);
        setHour12(12); setMinute(0); setSecond(0); setAmpm('AM');
      }
      setIsModified(false);
    });
  }, [isModified, openConfirm, parseTimeString]);
  const handleCancel = useCallback(() => {
    if (isModified) {
      // Show confirmation dialog if form is modified
      openConfirm('cancel', 'Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?', () => {
        const basePath = window.location.pathname.includes('/admin/settings-and-config') ? '/admin/settings-and-config' : '/settings-and-config';
        // Always navigate back to the Notification Setup list when cancelling changes
        navigate(`${basePath}/notification`, { replace: true });
      });
    } else {
      // If form is not modified, always go back to notification list
      handleBack();
    }
  }, [isModified, handleBack, navigate]);
  const handleSave = useCallback(async () => {
    // call save API
    try {
      // Debug log before saving
      // eslint-disable-next-line no-console
      console.log('handleSave: payload', { frequency, enablePush, timeOfDelivery, daysOfDelivery, loadedRecordId });
      const resp = await saveSystemNotification(frequency, enablePush, timeOfDelivery, daysOfDelivery, loadedRecordId);
      // eslint-disable-next-line no-console
      console.log('saveSystemNotification response', resp);
      setIsModified(false);
      // After successful save, update initial values to match current form
      initialValuesRef.current = { frequency, enablePush, timeOfDelivery, daysOfDelivery };
      return resp;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to save system notification', error);
      throw error;
    }
  }, [frequency, enablePush, timeOfDelivery, daysOfDelivery]);

  // Confirm actions are handled via useConfirmDialog hook; provide the on-yes behavior when opening the dialog above
  // Validate time string is 'HH:MM:SS AM'/'PM' (12-hour) or 'HH:MM:SS' (24-hour)
  const isValidTimeString = useCallback((t: string) => {
    if (!t) return false;
    const tt = t.trim();
    const re12 = /^(0?[1-9]|1[0-2]):[0-5]\d:[0-5]\d\s?(AM|PM)$/i;
    const re24 = /^(?:[01]?\d|2[0-3]):[0-5]\d:[0-5]\d$/;
    return re12.test(tt) || re24.test(tt);
  }, []);

  // Submit enabling rules:
  // - Fields must be valid (frequency, time, days).
  // - If viewing an existing record (read-only view) the Submit stays disabled
  //   (light-gray) until the user modifies any field (`isModified === true`).
  // - If editing an existing saved record (loadedRecordId present), require a
  //   modification before enabling submit.
  // - If creating a new record (no loadedRecordId), enable Submit as soon as
  //   mandatory fields are valid.
  const isSubmitEnabled = useMemo(() => {
    const fieldsValid = !!(frequency && isValidTimeString(timeOfDelivery) && daysOfDelivery.length > 0);
    if (!fieldsValid) return false;

    if (isReadOnlyView) {
      return isModified;
    }

    if (loadedRecordId) {
      return isModified;
    }

    // New record: allow submit when fields are valid
    return true;
  }, [frequency, timeOfDelivery, daysOfDelivery, isValidTimeString, isModified, loadedRecordId, isReadOnlyView]);

  // time validation handled by `isSubmitEnabled` and `isValidTimeString` when submitting

  const handleSubmit = useCallback(async () => {
    // Debug log to ensure submit was invoked with proper state
    // eslint-disable-next-line no-console
    console.log('handleSubmit invoked', { isSubmitEnabled, frequency, enablePush, timeOfDelivery, daysOfDelivery, loadedRecordId });
    if (!isSubmitEnabled) {
      // eslint-disable-next-line no-console
      console.warn('handleSubmit: submit prevented because isSubmitEnabled is false');
      return;
    }
    try {
      await handleSave();

      // Mark notification type as active so Notification list changes Configure -> View
      if (notificationTypeId && notificationType) {
        try {
          await saveNotificationType({ id: parseInt(notificationTypeId, 10), notification_type: notificationType.notification_type, is_active: true }, 'u');
          // Refresh list so UI updates
          // @ts-ignore
          dispatch(fetchNotificationTypes());
        } catch (err) {
          console.error('Failed to update notification_type.is_active for system notification:', err);
        }
      }

      // Show success message immediately on current page, then navigate with state
      const basePath = window.location.pathname.includes('/admin/settings-and-config') ? '/admin/settings-and-config' : '/settings-and-config';
      const submitTimestamp = Date.now();
      console.log('🚀 Submit clicked at:', new Date(submitTimestamp).toISOString(), 'Timestamp:', submitTimestamp);
      
      // Show success message immediately on current page
      showSuccess('Configure System Notification saved successfully');
      console.log('✅ Success message shown on submit page');
      
      navigate(`${basePath}/notification`, { 
        replace: true,
        state: { 
          successMessage: 'Configure System Notification saved successfully',
          submitTimestamp
        }
      });
    } catch (err) {
      // keep on page and log error (optionally show notification)
      // eslint-disable-next-line no-console
      console.error('Submit failed', err);
    }
  }, [isSubmitEnabled, handleSave, notificationTypeId, notificationType, dispatch, showSuccess, navigate]);


  // Handlers for when user selects a value in the picker columns. These update the corresponding time part and then reconstruct the full time string to update the field. 
  const handleHourSelect = useCallback((hour: number) => { 
    setHour12(hour); 
    setHourChosen(true); 
    updateTimeFromSpinner(hour, minuteRef.current, secondRef.current, ampmRef.current); 
  }, [updateTimeFromSpinner]);
  
  const handleMinuteSelect = useCallback((min: number) => { 
    setMinute(min); 
    setMinuteChosen(true); 
    updateTimeFromSpinner(hour12Ref.current, min, secondRef.current, ampmRef.current); 
  }, [updateTimeFromSpinner]);
  
  const handleSecondSelect = useCallback((sec: number) => { 
    setSecond(sec); 
    setSecondChosen(true); 
    updateTimeFromSpinner(hour12Ref.current, minuteRef.current, sec, ampmRef.current); 
  }, [updateTimeFromSpinner]);
  
  const handleAmpmSelect = useCallback((ampmVal: 'AM' | 'PM', shouldClosePicker: boolean = true) => {
    setAmpm(ampmVal);
    // Mark AM/PM as chosen to show center highlight 
    setAmpmChosen(true);
    updateTimeFromSpinner(hour12Ref.current, minuteRef.current, secondRef.current, ampmVal);
    // Close picker only when explicitly selected via click, not from keyboard/wheel scrolling
    if (shouldClosePicker) {
      setShowTimePicker(false);
    }
  }, [updateTimeFromSpinner]);

  // Visible 3-item circular lists for picker (prev, current, next)
  const visibleHours = useMemo(() => {
    const prev = hour12 === 1 ? 12 : hour12 - 1;
    const next = hour12 === 12 ? 1 : hour12 + 1;
    return [prev, hour12, next];
  }, [hour12]);

  const visibleMinutes = useMemo(() => {
    const prev = (minute + 59) % 60;
    const next = (minute + 1) % 60;
    return [prev, minute, next];
  }, [minute]);

  const visibleSeconds = useMemo(() => {
    const prev = (second + 59) % 60;
    const next = (second + 1) % 60;
    return [prev, second, next];
  }, [second]);

  // Increment/decrement functions that read from refs to get current state
  const incHour = useCallback(() => {
    const current = hour12Ref.current;
    handleHourSelect(current === 12 ? 1 : current + 1);
  }, [handleHourSelect]);
  
  const decHour = useCallback(() => {
    const current = hour12Ref.current;
    handleHourSelect(current === 1 ? 12 : current - 1);
  }, [handleHourSelect]);
  
  const incMinute = useCallback(() => {
    const current = minuteRef.current;
    handleMinuteSelect((current + 1) % 60);
  }, [handleMinuteSelect]);
  
  const decMinute = useCallback(() => {
    const current = minuteRef.current;
    handleMinuteSelect((current + 59) % 60);
  }, [handleMinuteSelect]);
  
  const incSecond = useCallback(() => {
    const current = secondRef.current;
    handleSecondSelect((current + 1) % 60);
  }, [handleSecondSelect]);
  
  const decSecond = useCallback(() => {
    const current = secondRef.current;
    handleSecondSelect((current + 59) % 60);
  }, [handleSecondSelect]);

  // AM/PM visible items: show other, selected, and empty slot (so it aligns like numeric columns but shows only one other)
  const visibleAmPm = useMemo(() => {
    const other = ampm === 'AM' ? 'PM' : 'AM';
    return [other, ampm, ''] as Array<string>;
  }, [ampm]);

  // AM/PM toggling helpers that read from refs
  const toggleAmpm = useCallback(() => {
    const current = ampmRef.current;
    // Pass false to prevent closing picker during keyboard/wheel scroll
    handleAmpmSelect(current === 'AM' ? 'PM' : 'AM', false);
  }, [handleAmpmSelect]);
  
  const incAmpm = useCallback(() => toggleAmpm(), [toggleAmpm]);
  const decAmpm = useCallback(() => toggleAmpm(), [toggleAmpm]);
  
  // Update function refs whenever functions change
  incHourRef.current = incHour;
  decHourRef.current = decHour;
  incMinuteRef.current = incMinute;
  decMinuteRef.current = decMinute;
  incSecondRef.current = incSecond;
  decSecondRef.current = decSecond;
  incAmpmRef.current = incAmpm;
  decAmpmRef.current = decAmpm;
  toggleAmpmRef.current = toggleAmpm;

  return (
    <Box sx={{ width: '100%', minHeight: '100%', backgroundColor: '#FAFAF9', display: 'flex', flexDirection: 'column' }}>
      <React.Suspense fallback={<div></div>}>
        <Box sx={{
          // Broadly target disabled next/submit buttons rendered by various
          // FormHeader implementations (data-testid, aria-disabled, MUI disabled classes)
          // Only target the Next/Submit button (do not affect Save/Reset)
          '& button[data-testid="next-button"][disabled], & button[data-testid="next-button"][aria-disabled="true"], & button[data-testid="next-button"].Mui-disabled, & [data-testid="next-button"][role="button"][aria-disabled="true"]': {
            backgroundColor: '#f0f0f0 !important',
            color: '#9b9b9b !important',
            borderColor: '#e6e6e6 !important',
            opacity: 1,
            pointerEvents: 'none'
          }
        }}>
          <FormHeader
          title="Configure System Notification"
          onBack={handleBack}
          showBackButton={true}
          showSaveButton={true}
          showResetButton={true}
          isResetEnabled={isModified}
          showCancelButton={true}
          onReset={handleReset}
          onSave={handleSave}
          onCancel={handleCancel}
          isFormModified={isModified}
          // Always disable Save button throughout this workflow per request
          isSaveDisabled={true}
          showNextButton={true}
          onNext={handleSubmit}
          // Some FormHeader implementations expect `isNextDisabled` instead
          // of `isNextEnabled` to control the disabled state. Provide both
          // shapes to be resilient across mocked and federated versions.
          isNextEnabled={isSubmitEnabled}
          isNextDisabled={!isSubmitEnabled}
          nextButtonText="Submit"
          useSubmitIcon={true}
          />
        </Box>

        <GridStyles />
            <Box sx={settingsAndConfigStyles.gridContainer}>
              <Box sx={settingsAndConfigStyles.gridWrapper}>
                <Box sx={{ maxWidth: '100%', width: '100%', p: '14px' }}>
                  <Box sx={{ ...ssoConfigurationStyles.entityFormContainer, backgroundColor: '#fff', borderRadius: 2, border: '1px solid #fffbfb' }}>
                  <React.Suspense fallback={<div></div>}>
                    <FormSection>
                      {/* Wrapper to allow overlaying divider between col1 and col2 */}
                      <Box sx={{ position: 'relative', mb: 0 }}>
                        {/* Top labels row aligned to columns: Frequency | Scheduling | (empty) */}
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, alignItems: 'center' }}>
                          <FormSection title="Frequency" marginBottom={0} />
                          <FormSection title="Scheduling" marginBottom={0} />
                          <Box />
                        </Box>

                        {/* Absolute vertical divider centered in the gap between col1 and col2 (shift left by 23px, height 113px) */}
                        <Box sx={{ position: 'absolute', left: 'calc(33.3333% + 16px - 23px)', top: 2, width: 2, height: 119, backgroundColor: '#E0E0E0', borderRadius: 1 }} />

                        {/* Three controls in one row with equal widths */}
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 4, rowGap: '12px', alignItems: 'start', mt: 2 }}>
                        {/* Frequency select */}
                        <Box>
                          <FieldWithHelpIcon tooltipText="Select how often notifications should be sent (Instant, Daily, Weekly etc).">
                            <SelectField label="Frequency Option" value={frequency} placeholder="Select Frequency Option" onChange={(v: unknown) => setFrequency(v as string)} options={frequencyOptions} required={true} fullWidth />
                          </FieldWithHelpIcon>
                        </Box>

                        {/* Time of Delivery */}
                        <Box sx={{ border: 'none !important', outline: 'none !important' }}>
                          <FieldWithHelpIcon tooltipText="Time picker allows selecting HH:MM:SS in 12-hour format.">
                            <Box 
                              ref={timeFieldRef} 
                              sx={{ 
                                position: 'relative', 
                                width: '100%', 
                                border: 'none !important', 
                                boxShadow: 'none !important', 
                                outline: 'none !important',
                                '& > *': { border: 'none', outline: 'none' }
                              }}
                            >
                              <React.Suspense fallback={<div />}>
                               {/* The SelectField is used here for its input styling and built-in focus/validation states, but the dropdown and options are disabled since we're implementing a custom picker. The onClick handlers toggle the visibility of our custom picker. */}
                                  {/* Use the shared `ReusableTooltip` from `commonApp` so the clock
                                    icon's tooltip is consistent and reusable across apps. We
                                    lazy-load the tooltip component (module-federation) and
                                    wrap only the icon so the tooltip target is precise. */}
                                <SelectField 
                                  label="Time of Delivery" 
                                  value={timeOfDelivery} 
                                  onChange={(v: string) => setTimeOfDelivery(v)} 
                                  placeholder={timePlaceholder} 
                                  options={[]} 
                                  required={true} 
                                  fullWidth={true} 
                                  size="small"
                                  customIcon={
                                    <React.Suspense fallback={<div />}>
                                      {/* Wrap icon with common tooltip so tooltip style/behavior
                                          comes from the shared implementation (accessible,
                                          consistent, and easier to maintain). */}
                                      <ReusableTooltip title="Clock">
                                        <AccessTimeIcon sx={{ fontSize: 16, color: '#6c757d' }} />
                                      </ReusableTooltip>
                                    </React.Suspense>
                                  }
                                  onFieldClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setShowTimePicker(!showTimePicker); 
                                    if (!showTimePicker) setPickerFocusedColumn(0);
                                  }}
                                  onIconClick={(e) => { 
                                    e.stopPropagation(); 
                                    setShowTimePicker(!showTimePicker); 
                                    if (!showTimePicker) setPickerFocusedColumn(0); 
                                  }}
                                />
                              </React.Suspense>

                              {showTimePicker && (
                              
                                <Box ref={timePickerRef} sx={{ border: '1px solid #fffbfb', boxShadow: '0px 4px 12px rgba(0,0,0,0.12)', borderRadius: '8px', p: 0.5, backgroundColor: '#fff', display: 'inline-flex', gap: 1, alignItems: 'flex-start', width: 'auto', position: 'absolute', right: 0, top: 'calc(100% + 4px)', zIndex: 1100, minWidth: COLUMN_WIDTH * 4 + 32 }}>
                                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                                    {/* Hours column: center item is current hour (index 0) - wheel increments/decrements */}
                                    {renderPickerColumn(visibleHours, handleHourSelect, hourListRef, (e: any) => { e.preventDefault(); if (e.deltaY > 0) incHour(); else decHour(); }, PICKER_TRANSLATE, hourChosen, 0)}

                                    {/* Minutes column: wheel changes minute */}
                                    {renderPickerColumn(visibleMinutes, handleMinuteSelect, minuteListRef, (e: any) => { e.preventDefault(); if (e.deltaY > 0) incMinute(); else decMinute(); }, PICKER_TRANSLATE, minuteChosen, 1)}

                                    {/* Seconds column: wheel changes second */}
                                    {renderPickerColumn(visibleSeconds, handleSecondSelect, secondListRef, (e: any) => { e.preventDefault(); if (e.deltaY > 0) incSecond(); else decSecond(); }, PICKER_TRANSLATE, secondChosen, 2)}

                                    {/* AM/PM column: wheel toggles AM/PM */}
                                    {renderPickerColumn(visibleAmPm, handleAmpmSelect, ampmListRef, (e: any) => { e.preventDefault(); if (e.deltaY > 0) incAmpm(); else decAmpm(); }, PICKER_TRANSLATE, ampmChosen, 3)}
                                  </Box>
                                </Box>
                              )}
                            </Box>

                          </FieldWithHelpIcon>

                            <Box ref={exampleTextRef} sx={{ mt: 0.5, color: '#6c757d', fontSize: '13px', position: 'relative', width: '100%' }}>
                              <span>Time of Delivery → Example: 10:00:00 AM</span>
                            </Box>
                        </Box>

                        {/* Days of Delivery (nudge down 5px) */}
                        <Box sx={{ mt: '5px' }}>
                          <React.Suspense fallback={<div />}>
                            <MultiSelectField label="Days of Delivery (for Weekly)" placeholder="Select Days of Delivery" value={daysOfDelivery} onChange={(v: unknown) => { if (Array.isArray(v)) setDaysOfDelivery(v as string[]); else if (v) setDaysOfDelivery([v as string]); else setDaysOfDelivery([]); }} options={daysOptionsLabels} required={true} fullWidth />
                          </React.Suspense>
                        </Box>
                      </Box>
                    </Box>
                    </FormSection>

                    {/* Horizontal dashed divider */}
                    <Box 
                      sx={{ 
                        height: '1px', 
                        background: 'repeating-linear-gradient(to right, transparent, transparent 4px, #E0E0E0 4px, #E0E0E0 8px)', 
                        mt: '18px',
                        mb: 0,
                        flexShrink: 0 
                      }} 
                    />

                    {/* Push Notification - placed below dashed divider */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minHeight: 64, zIndex: 2, pl: 0 }}>
                      <FieldWithHelpIcon tooltipText="Enable this option to send notifications via push channels.">
                        <FormSection title="Push Notification" marginBottom={0} />
                      </FieldWithHelpIcon>
                      <Box sx={{ mt: 0.5 }}>
                        <React.Suspense fallback={<div />}>
                          <CustomCheckbox
                            label="Enable Push Notifications"
                            checked={enablePush}
                            onChange={(event: any) => setEnablePush(event.target.checked)}
                            labelProps={{
                              sx: {
                                // keep other paddings 0 but add 4px on left only
                                '& .MuiCheckbox-root': { padding: '0 0 0 12px' },
                                '& .MuiFormControlLabel-label': {
                                  color: '#6c757d',
                                  fontSize: '13px',
                                  fontWeight: 400,
                                  fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                                  marginLeft: '8px'
                                }
                              }
                            }}
                          />
                        </React.Suspense>
                      </Box>
                    </Box>
                  </React.Suspense>
                  </Box>
                </Box>
              </Box>
            </Box>

        {/* Notification alerts */}
        <NotificationAlerts
          confirmation={{
            open: confirmOpen,
            message: confirmMessage,
            onConfirmNo: handleConfirmNo,
            onConfirmYes: handleConfirmYes,
          }}
          validation={{
            open: validationNotification.open,
            variant: validationNotification.variant === 'success' ? 'success' : 'error',
            message: validationNotification.message,
            onClose: close,
            autoHideDuration: 3000,
          }}
        />
      </React.Suspense>
    </Box>
  );
};

export default ConfigureSystemNotification;