package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.model.SamlResponse;
import com.iqg.enplan.settings.configuration.service.SamlResponseService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class SamlCaptureControllerTest {

    @Mock
    private SamlResponseService samlService;

    @InjectMocks
    private SamlCaptureController samlCaptureController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testCaptureSaml() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addParameter("samlResponse", "<saml>response</saml>");

        SamlResponse mockResponse = new SamlResponse(1L, "<saml>response</saml>");
        when(samlService.save(anyString())).thenReturn(mockResponse);

        ResponseEntity<?> response = samlCaptureController.captureSaml(request, null);

        assertEquals(302, response.getStatusCodeValue());
        assertTrue(response.getHeaders().getLocation().toString().contains("/login?responseId=1"));
        verify(samlService, times(1)).save("<saml>response</saml>");
    }

    @Test
    void testCaptureSamlMissingResponse() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        ResponseEntity<?> response = samlCaptureController.captureSaml(request, null);

        assertEquals(400, response.getStatusCodeValue());
        assertEquals("Missing SAMLResponse parameter", response.getBody());
    }

    @Test
    void testGetResponse() {
        SamlResponse mockResponse = new SamlResponse(1L, "<saml>response</saml>");
        when(samlService.findById(1L)).thenReturn(Optional.of(mockResponse));

        ResponseEntity<?> response = samlCaptureController.getResponse(1L);

        assertEquals(200, response.getStatusCodeValue());
        assertEquals(mockResponse, response.getBody());
    }

    @Test
    void testGetResponseNotFound() {
        when(samlService.findById(1L)).thenReturn(Optional.empty());

        ResponseEntity<?> response = samlCaptureController.getResponse(1L);

        assertEquals(404, response.getStatusCodeValue());
    }

    @Test
    void testGetAllResponses() {
        SamlResponse mockResponse1 = new SamlResponse(1L, "<saml>response1</saml>");
        SamlResponse mockResponse2 = new SamlResponse(2L, "<saml>response2</saml>");
        when(samlService.findAll()).thenReturn(List.of(mockResponse1, mockResponse2));

        ResponseEntity<List<SamlResponse>> response = samlCaptureController.getAllResponses();

        assertEquals(200, response.getStatusCodeValue());
        assertEquals(2, response.getBody().size());
        assertTrue(response.getBody().contains(mockResponse1));
        assertTrue(response.getBody().contains(mockResponse2));
    }
}