package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.GoogleSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.MicrosoftSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.SsoConfigDto;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.service.SsoConfigService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import jakarta.servlet.http.HttpServletRequest;
import com.iqg.enplan.settings.configuration.controller.SamlCaptureController;
import com.iqg.enplan.settings.configuration.model.SamlResponse;
import com.iqg.enplan.settings.configuration.service.SamlResponseService;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;

@ExtendWith(MockitoExtension.class)
class SsoConfigControllerTest {

    @Mock
    private SsoConfigService service;

    @InjectMocks
    private SsoConfigController controller;

    private SsoConfig sampleConfig;
    private SsoConfigDto sampleDto;
    private MicrosoftSsoConfigRequest microsoftRequest;
    private GoogleSsoConfigRequest googleRequest;

    @BeforeEach
    void setUp() {
        sampleConfig = new SsoConfig();
        sampleConfig.setConfigId(1L);
        sampleConfig.setProviderId(1L);
        sampleConfig.setAuthProtocol("oauth2");

        sampleDto = new SsoConfigDto();
        sampleDto.setProviderId(1L);
        sampleDto.setAuthProtocol("oauth2");

        microsoftRequest = new MicrosoftSsoConfigRequest();
        microsoftRequest.setAuthProtocol("oauth2");
        microsoftRequest.setClientId("client-id");
        microsoftRequest.setClientSecret("client-secret");
        microsoftRequest.setIdpUrl("https://login.microsoftonline.com/tenant");

        googleRequest = new GoogleSsoConfigRequest();
        googleRequest.setAuthProtocol("oauth2");
        googleRequest.setClientId("client-id");
        googleRequest.setClientSecret("client-secret");
        googleRequest.setIdpUrl("https://accounts.google.com");
    }

    @Test
    @DisplayName("Test getAll - Success")
    void getAll_Success() {
        // Arrange
        List<SsoConfig> configs = Arrays.asList(sampleConfig);
        when(service.getAll()).thenReturn(configs);

        // Act
        List<SsoConfig> result = controller.getAll();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(service).getAll();
    }

    @Test
    @DisplayName("Test getById - Success")
    void getById_Success() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));

        // Act
        ResponseEntity<SsoConfig> response = controller.getById(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(sampleConfig.getConfigId(), response.getBody().getConfigId());
        verify(service).getById(1L);
    }

    @Test
    @DisplayName("Test getById - Not Found")
    void getById_NotFound() {
        // Arrange
        when(service.getById(999L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<SsoConfig> response = controller.getById(999L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(service).getById(999L);
    }

    // --- Additional tests for SamlCaptureController to increase coverage ---
    @Test
    @DisplayName("captureSaml - direct param redirects to frontend")
    void captureSaml_DirectParam_Redirects() {
        SamlResponseService samlService = mock(SamlResponseService.class);
        SamlCaptureController controller = new SamlCaptureController(samlService, "http://frontend.test");

        HttpServletRequest req = mock(HttpServletRequest.class);
        SamlResponse saved = new SamlResponse(42L, "payload");
        when(samlService.save("payload")).thenReturn(saved);

        ResponseEntity<?> resp = controller.captureSaml(req, "payload");

        assertEquals(302, resp.getStatusCodeValue());
        assertTrue(resp.getHeaders().getLocation().toString().contains("http://frontend.test/login?responseId=42"));
        verify(samlService).save("payload");
    }

    @Test
    @DisplayName("captureSaml - fallback request parameters (lowercase)")
    void captureSaml_FallbackRequestParams() {
        SamlResponseService samlService = mock(SamlResponseService.class);
        SamlCaptureController controller = new SamlCaptureController(samlService, "http://fe.local");

        HttpServletRequest req = mock(HttpServletRequest.class);
        when(req.getParameter(ControllerConstants.PARAM_SAML_RESPONSE)).thenReturn(null);
        when(req.getParameter("samlResponse")).thenReturn("lower-payload");

        SamlResponse saved = new SamlResponse(7L, "lower-payload");
        when(samlService.save("lower-payload")).thenReturn(saved);

        ResponseEntity<?> resp = controller.captureSaml(req, null);

        assertEquals(302, resp.getStatusCodeValue());
        assertEquals("http://fe.local/login?responseId=7", resp.getHeaders().getLocation().toString());
        verify(samlService).save("lower-payload");
    }

    @Test
    @DisplayName("captureSaml - missing param returns bad request")
    void captureSaml_MissingParam_BadRequest() {
        SamlResponseService samlService = mock(SamlResponseService.class);
        SamlCaptureController controller = new SamlCaptureController(samlService, "http://fe");

        HttpServletRequest req = mock(HttpServletRequest.class);
        when(req.getParameter(ControllerConstants.PARAM_SAML_RESPONSE)).thenReturn(null);
        when(req.getParameter("samlResponse")).thenReturn(null);

        ResponseEntity<?> resp = controller.captureSaml(req, null);

        assertEquals(400, resp.getStatusCodeValue());
        assertEquals("Missing SAMLResponse parameter", resp.getBody());
        verify(samlService, never()).save(anyString());
    }

    @Test
    @DisplayName("captureSaml - initial whitespace uses ControllerConstants param")
    void captureSaml_InitialWhitespace_UsesControllerConstant() {
        SamlResponseService samlService = mock(SamlResponseService.class);
        SamlCaptureController controller = new SamlCaptureController(samlService, "http://fe.upper");

        HttpServletRequest req = mock(HttpServletRequest.class);
        when(req.getParameter(ControllerConstants.PARAM_SAML_RESPONSE)).thenReturn("upper-payload");

        SamlResponse saved = new SamlResponse(21L, "upper-payload");
        when(samlService.save("upper-payload")).thenReturn(saved);

        ResponseEntity<?> resp = controller.captureSaml(req, "   ");

        assertEquals(302, resp.getStatusCodeValue());
        assertEquals("http://fe.upper/login?responseId=21", resp.getHeaders().getLocation().toString());
        verify(samlService).save("upper-payload");
    }

    @Test
    @DisplayName("captureSaml - initial empty and no fallbacks returns bad request")
    void captureSaml_EmptyInitial_NoFallbacks_BadRequest() {
        SamlResponseService samlService = mock(SamlResponseService.class);
        SamlCaptureController controller = new SamlCaptureController(samlService, "http://fe");

        HttpServletRequest req = mock(HttpServletRequest.class);
        when(req.getParameter(ControllerConstants.PARAM_SAML_RESPONSE)).thenReturn(null);
        when(req.getParameter("samlResponse")).thenReturn(null);

        ResponseEntity<?> resp = controller.captureSaml(req, "");

        assertEquals(400, resp.getStatusCodeValue());
        assertEquals("Missing SAMLResponse parameter", resp.getBody());
        verify(samlService, never()).save(anyString());
    }

    @Test
    @DisplayName("getResponse - found and not found")
    void getResponse_FoundAndNotFound() {
        SamlResponseService samlService = mock(SamlResponseService.class);
        SamlCaptureController controller = new SamlCaptureController(samlService, "http://fe");

        SamlResponse r = new SamlResponse(11L, "x");
        when(samlService.findById(11L)).thenReturn(Optional.of(r));
        when(samlService.findById(99L)).thenReturn(Optional.empty());

        ResponseEntity<?> ok = controller.getResponse(11L);
        assertEquals(200, ok.getStatusCodeValue());
        assertNotNull(ok.getBody());

        ResponseEntity<?> nf = controller.getResponse(99L);
        assertEquals(404, nf.getStatusCodeValue());
    }

    @Test
    @DisplayName("getAllResponses - returns list")
    void getAllResponses_ReturnsList() {
        SamlResponseService samlService = mock(SamlResponseService.class);
        SamlCaptureController controller = new SamlCaptureController(samlService, "http://fe");

        List<SamlResponse> list = Arrays.asList(new SamlResponse(1L, "a"));
        when(samlService.findAll()).thenReturn(list);

        ResponseEntity<List<SamlResponse>> resp = controller.getAllResponses();
        assertEquals(200, resp.getStatusCodeValue());
        assertEquals(1, resp.getBody().size());
    }

    @Test
    @DisplayName("Test create - Success")
    void create_Success() {
        // Arrange
        when(service.save(any(SsoConfigDto.class))).thenReturn(sampleConfig);

        // Act
        SsoConfig result = controller.create(sampleDto);

        // Assert
        assertNotNull(result);
        verify(service).save(any(SsoConfigDto.class));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - Success")
    void saveMicrosoftConfig_Success() {
        // Arrange
        when(service.saveMicrosoftConfig(any(MicrosoftSsoConfigRequest.class))).thenReturn(sampleConfig);

        // Act
        ResponseEntity<?> response = controller.saveMicrosoftConfig(microsoftRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).saveMicrosoftConfig(any(MicrosoftSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test saveGoogleConfig - Success")
    void saveGoogleConfig_Success() {
        // Arrange
        when(service.saveGoogleConfig(any(GoogleSsoConfigRequest.class))).thenReturn(sampleConfig);

        // Act
        ResponseEntity<?> response = controller.saveGoogleConfig(googleRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(service).saveGoogleConfig(any(GoogleSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test getStatus")
    void getStatus() {
        // Act
        String result = controller.getStatus();

        // Assert
        assertEquals("SSO Configuration Service is running", result);
    }

    @Test
    @DisplayName("Test getByName")
    void getByName() {
        // Act
        String result = controller.getByName();

        // Assert
        assertEquals("SsoConfigController getById", result);
    }

    @Test
    @DisplayName("Test update - Success")
    void update_Success() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        when(service.save(any(SsoConfigDto.class))).thenReturn(sampleConfig);

        // Act
        ResponseEntity<SsoConfig> response = controller.update(1L, sampleDto);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(1L);
        verify(service).save(any(SsoConfigDto.class));
    }

    @Test
    @DisplayName("Test update - Not Found")
    void update_NotFound() {
        // Arrange
        when(service.getById(999L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<SsoConfig> response = controller.update(999L, sampleDto);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNull(response.getBody());
        verify(service).getById(999L);
        verify(service, never()).save(any());
    }

    @Test
    @DisplayName("Test delete - Success")
    void delete_Success() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        doNothing().when(service).delete(1L);

        // Act
        ResponseEntity<Void> response = controller.delete(1L);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(service).getById(1L);
        verify(service).delete(1L);
    }

    @Test
    @DisplayName("Test delete - Not Found")
    void delete_NotFound() {
        // Arrange
        when(service.getById(999L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Void> response = controller.delete(999L);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(service).getById(999L);
        verify(service, never()).delete(anyLong());
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - Validation Error")
    void saveMicrosoftConfig_ValidationError() {
        // Arrange
        when(service.saveMicrosoftConfig(any(MicrosoftSsoConfigRequest.class)))
            .thenThrow(new IllegalArgumentException("Invalid client ID"));

        // Act
        ResponseEntity<?> response = controller.saveMicrosoftConfig(microsoftRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).saveMicrosoftConfig(any(MicrosoftSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test saveMicrosoftConfig - Internal Error")
    void saveMicrosoftConfig_InternalError() {
        // Arrange
        when(service.saveMicrosoftConfig(any(MicrosoftSsoConfigRequest.class)))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<?> response = controller.saveMicrosoftConfig(microsoftRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).saveMicrosoftConfig(any(MicrosoftSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test saveGoogleConfig - Validation Error")
    void saveGoogleConfig_ValidationError() {
        // Arrange
        when(service.saveGoogleConfig(any(GoogleSsoConfigRequest.class)))
            .thenThrow(new IllegalArgumentException("Invalid client ID"));

        // Act
        ResponseEntity<?> response = controller.saveGoogleConfig(googleRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).saveGoogleConfig(any(GoogleSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test saveGoogleConfig - Internal Error")
    void saveGoogleConfig_InternalError() {
        // Arrange
        when(service.saveGoogleConfig(any(GoogleSsoConfigRequest.class)))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<?> response = controller.saveGoogleConfig(googleRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).saveGoogleConfig(any(GoogleSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test updateMicrosoftConfig - Success")
    void updateMicrosoftConfig_Success() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        when(service.updateMicrosoftConfig(eq(1L), any(MicrosoftSsoConfigRequest.class)))
            .thenReturn(sampleConfig);

        // Act
        ResponseEntity<?> response = controller.updateMicrosoftConfig(1L, microsoftRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(1L);
        verify(service).updateMicrosoftConfig(eq(1L), any(MicrosoftSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test updateMicrosoftConfig - Not Found")
    void updateMicrosoftConfig_NotFound() {
        // Arrange
        when(service.getById(999L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<?> response = controller.updateMicrosoftConfig(999L, microsoftRequest);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(999L);
        verify(service, never()).updateMicrosoftConfig(anyLong(), any());
    }

    @Test
    @DisplayName("Test updateMicrosoftConfig - Validation Error")
    void updateMicrosoftConfig_ValidationError() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        when(service.updateMicrosoftConfig(eq(1L), any(MicrosoftSsoConfigRequest.class)))
            .thenThrow(new IllegalArgumentException("Invalid client ID"));

        // Act
        ResponseEntity<?> response = controller.updateMicrosoftConfig(1L, microsoftRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(1L);
        verify(service).updateMicrosoftConfig(eq(1L), any(MicrosoftSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test updateMicrosoftConfig - Internal Error")
    void updateMicrosoftConfig_InternalError() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        when(service.updateMicrosoftConfig(eq(1L), any(MicrosoftSsoConfigRequest.class)))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<?> response = controller.updateMicrosoftConfig(1L, microsoftRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(1L);
        verify(service).updateMicrosoftConfig(eq(1L), any(MicrosoftSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test updateGoogleConfig - Success")
    void updateGoogleConfig_Success() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        when(service.updateGoogleConfig(eq(1L), any(GoogleSsoConfigRequest.class)))
            .thenReturn(sampleConfig);

        // Act
        ResponseEntity<?> response = controller.updateGoogleConfig(1L, googleRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(1L);
        verify(service).updateGoogleConfig(eq(1L), any(GoogleSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test updateGoogleConfig - Not Found")
    void updateGoogleConfig_NotFound() {
        // Arrange
        when(service.getById(999L)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<?> response = controller.updateGoogleConfig(999L, googleRequest);

        // Assert
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(999L);
        verify(service, never()).updateGoogleConfig(anyLong(), any());
    }

    @Test
    @DisplayName("Test updateGoogleConfig - Validation Error")
    void updateGoogleConfig_ValidationError() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        when(service.updateGoogleConfig(eq(1L), any(GoogleSsoConfigRequest.class)))
            .thenThrow(new IllegalArgumentException("Invalid client ID"));

        // Act
        ResponseEntity<?> response = controller.updateGoogleConfig(1L, googleRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(1L);
        verify(service).updateGoogleConfig(eq(1L), any(GoogleSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test updateGoogleConfig - Internal Error")
    void updateGoogleConfig_InternalError() {
        // Arrange
        when(service.getById(1L)).thenReturn(Optional.of(sampleConfig));
        when(service.updateGoogleConfig(eq(1L), any(GoogleSsoConfigRequest.class)))
            .thenThrow(new RuntimeException("Database error"));

        // Act
        ResponseEntity<?> response = controller.updateGoogleConfig(1L, googleRequest);

        // Assert
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        verify(service).getById(1L);
        verify(service).updateGoogleConfig(eq(1L), any(GoogleSsoConfigRequest.class));
    }

    @Test
    @DisplayName("Test getAll - Empty List")
    void getAll_EmptyList() {
        // Arrange
        when(service.getAll()).thenReturn(Collections.emptyList());

        // Act
        List<SsoConfig> result = controller.getAll();

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(service).getAll();
    }

    @Test
    @DisplayName("Test getAll - Multiple Configs")
    void getAll_MultipleConfigs() {
        // Arrange
        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(2L);
        List<SsoConfig> configs = Arrays.asList(sampleConfig, config2);
        when(service.getAll()).thenReturn(configs);

        // Act
        List<SsoConfig> result = controller.getAll();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        verify(service).getAll();
    }
}

