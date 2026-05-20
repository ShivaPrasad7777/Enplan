package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.GoogleSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.MicrosoftSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.SsoConfigDto;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.model.SsoProvider;
import com.iqg.enplan.settings.configuration.repository.SsoConfigRepository;
import com.iqg.enplan.settings.configuration.repository.SsoProviderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SsoConfigServiceTest {

    @Mock
    private SsoConfigRepository ssoConfigRepository;

    @Mock
    private SsoProviderRepository ssoProviderRepository;

    @InjectMocks
    private SsoConfigService service;

    private SsoConfig sampleConfig;
    private SsoProvider sampleProvider;
    private SsoConfigDto sampleDto;

    @BeforeEach
    void setUp() {
        sampleProvider = new SsoProvider();
        sampleProvider.setProviderId(1L);
        sampleProvider.setName("microsoft");

        sampleConfig = new SsoConfig();
        sampleConfig.setConfigId(1L);
        sampleConfig.setProviderId(1L);
        sampleConfig.setAuthProtocol("oauth2");
        sampleConfig.setClientId("client-id");
        sampleConfig.setClientSecret("client-secret");
        sampleConfig.setIdpUrl("https://login.microsoftonline.com/tenant");

        sampleDto = new SsoConfigDto();
        sampleDto.setProviderId(1L);
        sampleDto.setAuthProtocol("oauth2");
        sampleDto.setClientId("client-id");
        sampleDto.setClientSecret("client-secret");
        sampleDto.setIdpUrl("https://login.microsoftonline.com/tenant");
    }

    @Test
    @DisplayName("Test getAll - Success")
    void getAll_Success() {
        // Arrange
        List<SsoConfig> configs = Arrays.asList(sampleConfig);
        when(ssoConfigRepository.findAll()).thenReturn(configs);

        // Act
        List<SsoConfig> result = service.getAll();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(ssoConfigRepository).findAll();
    }

    @Test
    @DisplayName("Test getById - Success")
    void getById_Success() {
        // Arrange
        when(ssoConfigRepository.findById(1L)).thenReturn(Optional.of(sampleConfig));

        // Act
        Optional<SsoConfig> result = service.getById(1L);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(sampleConfig.getConfigId(), result.get().getConfigId());
        verify(ssoConfigRepository).findById(1L);
    }

    @Test
    @DisplayName("Test getById - Not Found")
    void getById_NotFound() {
        // Arrange
        when(ssoConfigRepository.findById(999L)).thenReturn(Optional.empty());

        // Act
        Optional<SsoConfig> result = service.getById(999L);

        // Assert
        assertFalse(result.isPresent());
        verify(ssoConfigRepository).findById(999L);
    }

    @Test
    @DisplayName("Test save - Success")
    void save_Success() {
        // Arrange
        when(ssoProviderRepository.existsById(1L)).thenReturn(true);
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.save(sampleDto);

        // Assert
        assertNotNull(result);
        verify(ssoProviderRepository).existsById(1L);
        verify(ssoConfigRepository).save(any(SsoConfig.class));
    }

    @Test
    @DisplayName("Test save - Invalid Provider ID")
    void save_InvalidProviderId() {
        // Arrange
        sampleDto.setProviderId(999L);
        when(ssoProviderRepository.existsById(999L)).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.save(sampleDto));
        verify(ssoProviderRepository).existsById(999L);
        verify(ssoConfigRepository, never()).save(any(SsoConfig.class));
    }

    @Test
    @DisplayName("Test delete - Success")
    void delete_Success() {
        // Arrange
        doNothing().when(ssoConfigRepository).deleteById(1L);

        // Act
        service.delete(1L);

        // Assert
        verify(ssoConfigRepository).deleteById(1L);
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - OAuth2 Success")
    void saveMicrosoftConfig_OAuth2Success() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("client-secret");
        request.setRedirectUrl("https://example.com/callback");
        request.setIdpUrl("https://login.microsoftonline.com/tenant");
        request.setTenantId("tenant-id");

        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));
        when(ssoConfigRepository.findByProviderNameAndAuthProtocol("microsoft", "oauth2")).thenReturn(Optional.empty());
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.saveMicrosoftConfig(request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).save(any(SsoConfig.class));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - SAML2 Success")
    void saveMicrosoftConfig_SAML2Success() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("saml2");
        request.setCertificate("-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----");
        request.setIdpUrl("https://login.microsoftonline.com/tenant");
        request.setTenantId("tenant-id");

        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));
        when(ssoConfigRepository.findByProviderNameAndAuthProtocol("microsoft", "saml2")).thenReturn(Optional.empty());
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.saveMicrosoftConfig(request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).save(any(SsoConfig.class));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - Provider Not Found")
    void saveMicrosoftConfig_ProviderNotFound() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.saveMicrosoftConfig(request));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - OAuth2 Missing Client ID")
    void saveMicrosoftConfig_OAuth2MissingClientId() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientSecret("client-secret");
        request.setRedirectUrl("https://example.com/callback");
        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.saveMicrosoftConfig(request));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - SAML2 Missing Certificate")
    void saveMicrosoftConfig_SAML2MissingCertificate() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("saml2");
        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.saveMicrosoftConfig(request));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - SAML2 Invalid Certificate Format")
    void saveMicrosoftConfig_SAML2InvalidCertificate() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("saml2");
        request.setCertificate("invalid-certificate");
        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.saveMicrosoftConfig(request));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - Update Existing")
    void saveMicrosoftConfig_UpdateExisting() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientId("new-client-id");
        request.setClientSecret("new-client-secret");
        request.setRedirectUrl("https://example.com/callback");
        request.setIdpUrl("https://login.microsoftonline.com/tenant");

        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));
        when(ssoConfigRepository.findByProviderNameAndAuthProtocol("microsoft", "oauth2")).thenReturn(Optional.of(sampleConfig));
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.saveMicrosoftConfig(request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).save(sampleConfig);
    }

    @Test
    @DisplayName("Test saveGoogleConfig - Success")
    void saveGoogleConfig_Success() {
        // Arrange
        GoogleSsoConfigRequest request = new GoogleSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("client-secret");
        request.setRedirectUrl("https://example.com/callback");
        request.setIdpUrl("https://accounts.google.com");

        SsoProvider googleProvider = new SsoProvider();
        googleProvider.setProviderId(2L);
        googleProvider.setName("google");

        when(ssoProviderRepository.findByNameIgnoreCase("google")).thenReturn(Optional.of(googleProvider));
        when(ssoConfigRepository.findByProviderNameAndAuthProtocol("google", "oauth2")).thenReturn(Optional.empty());
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.saveGoogleConfig(request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).save(any(SsoConfig.class));
    }

    @Test
    @DisplayName("Test saveGoogleConfig - Provider Not Found")
    void saveGoogleConfig_ProviderNotFound() {
        // Arrange
        GoogleSsoConfigRequest request = new GoogleSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        when(ssoProviderRepository.findByNameIgnoreCase("google")).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.saveGoogleConfig(request));
    }

    @Test
    @DisplayName("Test saveGoogleConfig - Invalid Protocol")
    void saveGoogleConfig_InvalidProtocol() {
        // Arrange
        GoogleSsoConfigRequest request = new GoogleSsoConfigRequest();
        request.setAuthProtocol("saml2");
        SsoProvider googleProvider = new SsoProvider();
        googleProvider.setProviderId(2L);
        googleProvider.setName("google");
        when(ssoProviderRepository.findByNameIgnoreCase("google")).thenReturn(Optional.of(googleProvider));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.saveGoogleConfig(request));
    }

    @Test
    @DisplayName("Test saveGoogleConfig - Missing Client ID")
    void saveGoogleConfig_MissingClientId() {
        // Arrange
        GoogleSsoConfigRequest request = new GoogleSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientSecret("client-secret");
        request.setRedirectUrl("https://example.com/callback");
        request.setIdpUrl("https://accounts.google.com");
        SsoProvider googleProvider = new SsoProvider();
        googleProvider.setProviderId(2L);
        googleProvider.setName("google");
        when(ssoProviderRepository.findByNameIgnoreCase("google")).thenReturn(Optional.of(googleProvider));

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.saveGoogleConfig(request));
    }

    @Test
    @DisplayName("Test updateMicrosoftConfig - Success")
    void updateMicrosoftConfig_Success() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientId("new-client-id");
        request.setClientSecret("new-client-secret");
        request.setRedirectUrl("https://example.com/callback");
        request.setIdpUrl("https://login.microsoftonline.com/tenant");

        when(ssoConfigRepository.findById(1L)).thenReturn(Optional.of(sampleConfig));
        when(ssoProviderRepository.findById(1L)).thenReturn(Optional.of(sampleProvider));
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.updateMicrosoftConfig(1L, request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).save(sampleConfig);
    }

    @Test
    @DisplayName("Test updateMicrosoftConfig - Config Not Found")
    void updateMicrosoftConfig_ConfigNotFound() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        when(ssoConfigRepository.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.updateMicrosoftConfig(999L, request));
    }

    @Test
    @DisplayName("Test updateGoogleConfig - Success")
    void updateGoogleConfig_Success() {
        // Arrange
        GoogleSsoConfigRequest request = new GoogleSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientId("new-client-id");
        request.setClientSecret("new-client-secret");
        request.setRedirectUrl("https://example.com/callback");
        request.setIdpUrl("https://accounts.google.com");

        SsoConfig googleConfig = new SsoConfig();
        googleConfig.setConfigId(2L);
        googleConfig.setProviderId(2L);
        SsoProvider googleProvider = new SsoProvider();
        googleProvider.setProviderId(2L);
        googleProvider.setName("google");

        when(ssoConfigRepository.findById(2L)).thenReturn(Optional.of(googleConfig));
        when(ssoProviderRepository.findById(2L)).thenReturn(Optional.of(googleProvider));
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(googleConfig);

        // Act
        SsoConfig result = service.updateGoogleConfig(2L, request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).save(googleConfig);
    }

    @Test
    @DisplayName("Test updateGoogleConfig - Config Not Found")
    void updateGoogleConfig_ConfigNotFound() {
        // Arrange
        GoogleSsoConfigRequest request = new GoogleSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        when(ssoConfigRepository.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> service.updateGoogleConfig(999L, request));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - Normalize SAML Protocol")
    void saveMicrosoftConfig_NormalizeSamlProtocol() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("saml"); // Should be normalized to "saml2"
        request.setCertificate("-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----");
        request.setIdpUrl("https://login.microsoftonline.com/tenant");

        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));
        when(ssoConfigRepository.findByProviderNameAndAuthProtocol("microsoft", "saml2")).thenReturn(Optional.empty());
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.saveMicrosoftConfig(request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).findByProviderNameAndAuthProtocol("microsoft", "saml2");
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - OAuth2 protocol")
    void saveMicrosoftConfig_OAuth2() {
        // Arrange
        MicrosoftSsoConfigRequest request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("client-secret");
        request.setTenantId("tenant-id");
        request.setRedirectUrl("https://example.com/callback");
        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));
        when(ssoConfigRepository.findByProviderNameAndAuthProtocol("microsoft", "oauth2"))
            .thenReturn(Optional.empty());
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = service.saveMicrosoftConfig(request);

        // Assert
        assertNotNull(result);
        verify(ssoConfigRepository).save(any(SsoConfig.class));
    }

    @Test
    @DisplayName("Test protocol normalization - SAML2.0 to saml2")
    void testProtocolNormalization() {
        // Test that protocol normalization works correctly for SAML2.0
        MicrosoftSsoConfigRequest request1 = new MicrosoftSsoConfigRequest();
        request1.setAuthProtocol("SAML2.0");
        request1.setIdpUrl("https://login.microsoftonline.com/tenant/saml2");
        request1.setCertificate("-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----");
        when(ssoProviderRepository.findByNameIgnoreCase("microsoft")).thenReturn(Optional.of(sampleProvider));
        // "SAML2.0" is normalized to "saml2"
        when(ssoConfigRepository.findByProviderNameAndAuthProtocol("microsoft", "saml2"))
            .thenReturn(Optional.empty());
        when(ssoConfigRepository.save(any(SsoConfig.class))).thenReturn(sampleConfig);

        SsoConfig result = service.saveMicrosoftConfig(request1);
        assertNotNull(result);
        verify(ssoConfigRepository).findByProviderNameAndAuthProtocol("microsoft", "saml2");
    }
}

