import { Box, Typography } from '@mui/material';
import IntegrationsViewShell from '../../components/settingsAndConfig/IntegrationsViewShell';
import React, { useCallback, useEffect, useState, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { SmtpProviderCard } from '../../components/settingsAndConfig/ProviderCard';
import { fetchSmsGatewayCredentialsFromApi } from '../../services/smsGatewayCredentialsFetchService';
import { toggleSmsGatewayEnable } from '../../services/smsGatewayToggleService';
import { fetchWhatsappGatewayCredentialsFromApi } from '../../services/whatsappGatewayCredentialsFetchService';
import { toggleWhatsappGatewayEnable } from '../../services/whatsappGatewayToggleService';
import type { RootState } from '../../store/configureStore';
import { fetchNotificationTypes } from '../../store/Reducers/notificationTypeSlice';
import { getBasePathFromPathname } from './setupHelpers';
import useValidationNotification from '../../hooks/useValidationNotification';
import { hasConfigSettingsPermission } from '../../utils/permissionUtils';
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));

type SmsRecord = {
  id?: number | string;
  gateway_name?: string | null;
  account_sid?: string | null;
  auth_token?: string | null;
  phone_number?: string | null;
  api_key?: string | null;
  api_secret?: string | null;
  brand_name?: string | null;
  is_active?: boolean | null;
};

const MobileNotificationsView: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ notificationTypeId: string }>();
  const notificationTypeId = params.notificationTypeId;
  const dispatch = useDispatch();
  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);

  const getBasePath = (): string => getBasePathFromPathname(location.pathname);

  useEffect(() => {
    if (!notificationTypes || notificationTypes.length === 0) {
      // @ts-ignore
      dispatch(fetchNotificationTypes());
    }
  }, [dispatch, notificationTypes]);

  // Replaced logical OR (||) with nullish coalescing operator (??) for safer handling of null/undefined
  const notificationDescription = (notificationTypes ?? []).find(nt => String(nt.id) === String(notificationTypeId))?.description;



  const handleSetupNotification = () => {
    const basePath = getBasePath();
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const notificationTypeIdLocal = pathSegments[pathSegments.length - 2];
    if (notificationTypeIdLocal) {
      navigate(`${basePath}/notification/${notificationTypeIdLocal}/configure`, { replace: true, state: { returnPath: location.pathname } });
    } else {
      navigate(`${basePath}/notification`, { replace: true });
    }
  };


  // NOTE: notification type id is derived where needed from the pathname directly.

  const [smsRecords, setSmsRecords] = useState<SmsRecord[]>([]);
  const [waRecords, setWaRecords] = useState<any[]>([]);
  const { validationNotification, showError, close } = useValidationNotification();

  const load = useCallback(async () => {
    try {
      const sms = await fetchSmsGatewayCredentialsFromApi();
      const wa = await fetchWhatsappGatewayCredentialsFromApi();
      const normalizeSms = (r: any): SmsRecord => ({
        id: r.id,
        gateway_name: r.gateway_name,
        account_sid: r.account_sid,
        auth_token: r.auth_token,
        phone_number: r.phone_number,
        api_key: r.api_key,
        api_secret: r.api_secret,
        brand_name: r.brand_name,
        is_active: ((): boolean | null => {
          if (typeof r.is_active === 'boolean') return r.is_active;
          if (r.is_active == null) return null;
          const v = String(r.is_active).toLowerCase();
          return v === 'true' || v === '1' || v === 't';
        })(),
      });

      setSmsRecords((sms ?? []).map(normalizeSms));
      setWaRecords(wa ?? []);
    } catch (e) {
      console.warn('Failed to fetch mobile credentials', e);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggle = async (idOrProvider: string, enable: boolean, providerType?: 'SMS' | 'WhatsApp') => {
    const providerId = idOrProvider;
    const smsIndex = smsRecords.findIndex(r => String(r.id) === String(providerId));
    const waIndex = waRecords.findIndex(r => String(r.id) === String(providerId));

    console.debug('[MobileNotifications] handleToggle called', { providerId, enable, smsIndex, waIndex });

    // Helper to perform optimistic update + toggle API with rollback on failure
    const doOptimisticToggle = async (
      records: any[],
      setRecords: (r: any[]) => void,
      idx: number,
      toggleFn: (id: string | number, enable: boolean) => Promise<any>,
      label: string
    ) => {
      const prev = [...records];
      const prevRecord = prev[idx];
      console.debug(`[MobileNotifications] ${label} prevRecord before toggle`, prevRecord);
      const updatedRecord = { ...prevRecord, is_active: enable, is_enable: enable };
      const next = [...prev];
      next[idx] = updatedRecord;
      setRecords(next);
      try {
        const resp = await toggleFn(prevRecord.id, enable);
        console.debug(`[MobileNotifications] ${label} toggle response`, resp);
        await load();
      } catch (err) {
        const msg = (err as any)?.message ?? String(err);
        const backendCode = (err as any)?.errorCode ?? (err as any)?.responseData?.errorCode;
        console.error(`[MobileNotifications] ${label} toggle failed`, err);
        setRecords(prev);
        const codeSuffix = backendCode ? ` (code: ${backendCode})` : '';
        showError(`${label} Failed to update provider status: ${msg}${codeSuffix}`);
      }
    };

    // If caller explicitly requested WhatsApp, try WA path first
    if (providerType === 'WhatsApp' && waIndex >= 0) {
      await doOptimisticToggle(waRecords, setWaRecords, waIndex, toggleWhatsappGatewayEnable, 'WhatsApp');
      return;
    }

    // If an existing SMS record was found, optimistic update + toggle API
    if (smsIndex >= 0 && providerType !== 'WhatsApp') {
      const prevSms = [...smsRecords];
      const prevRecord = prevSms[smsIndex];
      console.debug('[MobileNotifications] SMS prevRecord before toggle', prevRecord);
      const updatedRecord = { ...prevRecord, is_active: enable, is_enable: enable };
      const nextSms = [...prevSms];
      nextSms[smsIndex] = updatedRecord;
      setSmsRecords(nextSms);
      await doOptimisticToggle(smsRecords, setSmsRecords, smsIndex, toggleSmsGatewayEnable, 'SMS');
      return;
    }
    // If an existing WhatsApp record was found (and not handled above), optimistic update + toggle API
    if (waIndex >= 0) {
      const prevWa = [...waRecords];
      const prevRecord = prevWa[waIndex];
      console.debug('[MobileNotifications] WA prevRecord before toggle', prevRecord);
      const updatedRecord = { ...prevRecord, is_active: enable, is_enable: enable };
      const nextWa = [...prevWa];
      nextWa[waIndex] = updatedRecord;
      setWaRecords(nextWa);
      await doOptimisticToggle(waRecords, setWaRecords, waIndex, toggleWhatsappGatewayEnable, 'WhatsApp');
      return;
    }

    // If no record exists and enabling, navigate to configure/create page
    if (enable) {
      const basePath = getBasePath();
      const pathSegments = location.pathname.split('/').filter(Boolean);
      const notificationTypeIdLocal = pathSegments[pathSegments.length - 2];
      console.debug('[MobileNotifications] No record exists; navigating to configure for creation', { notificationTypeIdLocal });
      if (notificationTypeIdLocal) navigate(`${basePath}/notification/${notificationTypeIdLocal}/configure`, { state: { editMode: false, returnPath: location.pathname } });
    }
  };

  const handleEdit = (idOrProvider: string, explicitProviderType?: 'SMS' | 'WhatsApp') => {
    const id = idOrProvider;
    // Determine provider type: prefer explicit, otherwise detect from records
    const providerType: 'SMS' | 'WhatsApp' = explicitProviderType
      ?? (waRecords.findIndex(r => String(r.id) === String(id)) >= 0 ? 'WhatsApp' : 'SMS');

    const basePath = getBasePath();
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const notificationTypeIdLocal = pathSegments[pathSegments.length - 2];
      if (notificationTypeIdLocal) {
      console.debug('[MobileNotificationsView] navigate to configure for edit', { notificationTypeIdLocal, id, providerType });
      navigate(`${basePath}/notification/${notificationTypeIdLocal}/configure`, { state: { editMode: true, providerId: id, providerType, returnPath: location.pathname } });
    }
  };

  // Removed unnecessary assertion and replaced logical OR with nullish coalescing
  const smsProviders = smsRecords.map((r) => ({
    id: r.id ? String(r.id) : '',
    provider: 'SMS',
    gatewayName: r.gateway_name ?? 'Twilio',
    description: notificationDescription ?? undefined,
    is_active: ((): boolean => {
      if (typeof r.is_active === 'boolean') return r.is_active;
      const v = String(r.is_active ?? '').toLowerCase();
      return v === 'true' || v === '1' || v === 't';
    })(),
    is_enable: ((): boolean => {
      if (typeof r.is_active === 'boolean') return r.is_active;
      const v = String(r.is_active ?? '').toLowerCase();
      return v === 'true' || v === '1' || v === 't';
    })(),
  }));

  // Only show WhatsApp card when there are saved WhatsApp credential rows
  const waProviders = waRecords.map((r) => ({
    id: r.id ? String(r.id) : '',
    provider: 'WhatsApp',
    gatewayName: r.gateway_name ?? 'Twilio',
    description: notificationDescription ?? undefined,
    is_active: ((): boolean => {
      if (typeof r.is_active === 'boolean') return r.is_active;
      const v = String(r.is_active ?? '').toLowerCase();
      return v === 'true' || v === '1' || v === 't';
    })(),
    is_enable: ((): boolean => {
      if (typeof r.is_active === 'boolean') return r.is_active as boolean;
      const v = String(r.is_active ?? '').toLowerCase();
      return v === 'true' || v === '1' || v === 't';
    })(),
  }));

  const setupIcon = (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="#FFFFFF"><path d="M480-489Zm0 409q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM160-200v-80h80v-280q0-84 50.5-149T422-793q-10 22-15.5 46t-7.5 49q-35 21-57 57t-22 81v280h320v-122q20 3 40 3t40-3v122h80v80H160Zm480-280-12-60q-12-5-22.5-10.5T584-564l-58 18-40-68 46-40q-2-13-2-26t2-26l-46-40 40-68 58 18q11-8 21.5-13.5T628-820l12-60h80l12 60q12 5 22.5 10.5T776-796l58-18 40 68-46 40q2 13 2 26t-2 26l46 40-40 68-58-18q-11 8-21.5 13.5T732-540l-12 60h-80Zm40-120q33 0 56.5-23.5T760-680q0-33-23.5-56.5T680-760q-33 0-56.5 23.5T600-680q0 33 23.5 56.5T680-600Z"/></svg>' }} />
  );
  
  // Check CONFIG_SETTINGS permission to show/hide Setup button
  const showSetup = hasConfigSettingsPermission();

  return (
    <>
    <IntegrationsViewShell
      title="Mobile Notifications & Alerts"
      setupText="Setup Notification"
      setupIcon={setupIcon}
      onSetup={handleSetupNotification}
      onClose={() => { const basePath = getBasePath(); navigate(`${basePath}/notification`, { replace: true }); }}
      showSetup={showSetup}
    >
      {
        smsProviders.length === 0 && waProviders.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: { xs: 1.5, sm: 1.5 }, color: '#666' }}>
            <Typography variant="body2" sx={{ fontSize: { xs: '11px', sm: '12px' } }}>
              No providers found
            </Typography>
          </Box>
        ) : (
          <>
            {smsProviders.length === 0 ? (
              <Suspense key={`sms-new`}>
                <SmtpProviderCard
                  provider={{ id: 'sms-new', provider: 'SMS', description: notificationDescription ?? undefined, is_active: false, is_enable: false }}
                  onToggle={() => handleToggle('sms-new', true)}
                  onEdit={() => handleEdit('sms-new', 'SMS')}
                  forceShowEdit={true}
                />
              </Suspense>
            ) : smsProviders.map(p => (
              <Suspense key={`sms-${p.id}`}>
                <SmtpProviderCard provider={p as any} onToggle={(_, isEnabled) => handleToggle(p.id, isEnabled, 'SMS')} onEdit={() => handleEdit(p.id, 'SMS')} />
              </Suspense>
            ))}
            {waProviders.length > 0 && waProviders.map(p => (
              <Suspense key={`wa-${p.id}`}>
                <SmtpProviderCard provider={p as any} onToggle={(_, isEnabled) => handleToggle(p.id, isEnabled, 'WhatsApp')} onEdit={() => handleEdit(p.id, 'WhatsApp')} />
              </Suspense>
            ))}
          </>
        )
      }
    </IntegrationsViewShell>
      {/* Notification alerts for toggle success/failure */}
      <React.Suspense fallback={null}>
        <NotificationAlert
          open={validationNotification.open}
          variant={validationNotification.variant}
          title={validationNotification.variant === 'success' ? 'Success' : 'Error'}
          message={validationNotification.message}
          onClose={() => close()}
          autoHideDuration={3000}
        />
      </React.Suspense>
    </>
  );
};

export default MobileNotificationsView;



