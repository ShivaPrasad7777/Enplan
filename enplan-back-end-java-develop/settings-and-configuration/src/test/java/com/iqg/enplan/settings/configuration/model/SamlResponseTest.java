package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SamlResponseTest {

    @Test
    void testNoArgsConstructor() {
        SamlResponse samlResponse = new SamlResponse();
        assertNotNull(samlResponse);
    }

    @Test
    void testAllArgsConstructor() {
        SamlResponse samlResponse = new SamlResponse(1L, "<saml>response</saml>");
        assertEquals(1L, samlResponse.getResponseId());
        assertEquals("<saml>response</saml>", samlResponse.getResponseData());
    }

    @Test
    void testSettersAndGetters() {
        SamlResponse samlResponse = new SamlResponse();
        samlResponse.setResponseId(2L);
        samlResponse.setResponseData("<saml>newResponse</saml>");

        assertEquals(2L, samlResponse.getResponseId());
        assertEquals("<saml>newResponse</saml>", samlResponse.getResponseData());
    }

    @Test
    void testEqualsAndHashCode() {
        SamlResponse samlResponse1 = new SamlResponse(1L, "<saml>response</saml>");
        SamlResponse samlResponse2 = new SamlResponse(1L, "<saml>response</saml>");
        SamlResponse samlResponse3 = new SamlResponse(2L, "<saml>differentResponse</saml>");

        assertEquals(samlResponse1, samlResponse2);
        assertNotEquals(samlResponse1, samlResponse3);
        assertEquals(samlResponse1.hashCode(), samlResponse2.hashCode());
        assertNotEquals(samlResponse1.hashCode(), samlResponse3.hashCode());
    }

    @Test
    void testToString() {
        SamlResponse samlResponse = new SamlResponse(1L, "<saml>response</saml>");
        String expected = "SamlResponse(responseId=1, responseData=<saml>response</saml>)";
        assertEquals(expected, samlResponse.toString());
    }
}