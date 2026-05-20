package com.iqg.enplan.settings.configuration.util;

import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import lombok.extern.slf4j.Slf4j;
import org.opensaml.core.xml.config.XMLObjectProviderRegistrySupport;
import org.opensaml.core.xml.io.Unmarshaller;
import org.opensaml.core.xml.io.UnmarshallerFactory;
import org.opensaml.saml.saml2.core.*;
import org.opensaml.security.credential.Credential;
import org.opensaml.security.credential.CredentialSupport;
import org.opensaml.xmlsec.signature.Signature;
import org.opensaml.xmlsec.signature.support.SignatureValidator;
import org.opensaml.xmlsec.signature.support.SignatureException;
import org.w3c.dom.Document;
import org.w3c.dom.Element;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.cert.X509Certificate;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;


/**
 * Utility class for SAML 2.0 processing.
 * Handles parsing, validation, and extraction of user information from SAML responses.
 */
@Slf4j
public class SamlUtil {

    private SamlUtil() {
        // Utility class - prevent instantiation
    }

    static {
        // Initialize OpenSAML
        try {
            // For OpenSAML 3.x, use Bootstrap.initialize() instead
            org.opensaml.core.config.InitializationService.initialize();
        } catch (Exception e) {
            log.error("Failed to initialize OpenSAML", e);
            // Try alternative initialization for OpenSAML 3.x
            initializeOpenSamlAlternative(e);
        }
    }

    /**
     * Attempts alternative OpenSAML initialization if the primary initialization fails.
     *
     * @param originalException the exception from the primary initialization attempt
     * @throws SsoConfigurationException if alternative initialization also fails
     */
    private static void initializeOpenSamlAlternative(Exception originalException) {
        try {
            org.opensaml.core.config.InitializationService.initialize();
        } catch (Exception e2) {
            log.error("Alternative OpenSAML initialization also failed", e2);
            throw new SsoConfigurationException("Failed to initialize OpenSAML", originalException);
        }
    }

    /**
     * Parses a base64-encoded SAML response and extracts user information.
     *
     * @param samlResponseBase64 the base64-encoded SAML response
     * @param certificate the X.509 certificate for signature validation
     * @return map containing user attributes extracted from the SAML assertion
     * @throws SsoAuthenticationException if parsing or validation fails
     */
    public static Map<String, Object> parseSamlResponse(String samlResponseBase64, String certificate)
            throws SsoAuthenticationException {
        try {
            // Decode base64 SAML response
            byte[] samlBytes = Base64.getDecoder().decode(samlResponseBase64);
            
            log.debug("Parsing SAML response XML");
            
            // Parse XML document
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            factory.setNamespaceAware(true);
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
            factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
            
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document document = builder.parse(new ByteArrayInputStream(samlBytes));
            Element rootElement = document.getDocumentElement();
            
            // Unmarshall SAML Response
            UnmarshallerFactory unmarshallerFactory = XMLObjectProviderRegistrySupport.getUnmarshallerFactory();
            Unmarshaller unmarshaller = unmarshallerFactory.getUnmarshaller(rootElement);
            
            if (unmarshaller == null) {
                throw new SsoAuthenticationException("Failed to find unmarshaller for SAML response");
            }
            
            org.opensaml.core.xml.XMLObject xmlObject = unmarshaller.unmarshall(rootElement);
            
            if (!(xmlObject instanceof Response)) {
                throw new SsoAuthenticationException("SAML XML is not a valid SAML Response");
            }
            
            Response samlResponse = (Response) xmlObject;
            
            // Validate SAML response
            validateSamlResponse(samlResponse, certificate);
            
            // Extract user information from assertions
            return extractUserInfo(samlResponse);
            
        } catch (SsoAuthenticationException e) {
            log.error("SAML authentication exception: {}", e.getMessage());
            throw e;
        } catch (IllegalArgumentException e) {
            log.error("SAML response parsing error (invalid format): {}", e.getMessage(), e);
            throw new SsoAuthenticationException("Invalid SAML response format: " + e.getMessage() + 
                ". Please ensure the SAMLResponse is valid base64-encoded SAML 2.0 XML.", e);
        } catch (Exception e) {
            log.error("Failed to parse SAML response: {}", e.getMessage(), e);
            throw new SsoAuthenticationException("Failed to parse SAML response: " + e.getMessage() + 
                ". Error type: " + e.getClass().getSimpleName(), e);
        }
    }

    /**
     * Validates the SAML response signature using the provided certificate.
     *
     * @param samlResponse the SAML response to validate
     * @param certificate the X.509 certificate for validation
     * @throws SsoAuthenticationException if validation fails
     */
    private static void validateSamlResponse(Response samlResponse, String certificate)
            throws SsoAuthenticationException {
        try {
            // Check if response has assertions
            if (samlResponse.getAssertions().isEmpty()) {
                throw new SsoAuthenticationException("SAML response contains no assertions");
            }
            
            // Validate signature if certificate is provided
            Assertion assertion = samlResponse.getAssertions().get(0);
            Signature signature = assertion.getSignature();
            
            if (certificate != null && !certificate.trim().isEmpty()) {
                if (signature == null) {
                    log.warn("SAML assertion has no signature. Skipping signature validation.");
                    return;
                }
                // Parse certificate
                X509Certificate x509Certificate = parseCertificate(certificate);
                Credential credential = CredentialSupport.getSimpleCredential(x509Certificate, null);
                
                // Validate signature
                SignatureValidator.validate(signature, credential);
                log.debug("SAML response signature validated successfully");
            } else {
                log.warn("No certificate provided for SAML signature validation");
            }
            
            // Validate response status
            Status status = samlResponse.getStatus();
            if (status != null && status.getStatusCode() != null && !StatusCode.SUCCESS.equals(status.getStatusCode().getValue())) {
                String statusCode = status.getStatusCode().getValue();
                // Get status message if available (OpenSAML 3.x compatible)
                String statusMessage = extractStatusMessage(status);
                throw new SsoAuthenticationException(
                    String.format("SAML authentication failed with status: %s - %s", statusCode, statusMessage));
            }
            
        } catch (SignatureException e) {
            log.error("SAML signature validation failed: {}", e.getMessage(), e);
            throw new SsoAuthenticationException("SAML signature validation failed: " + e.getMessage() + 
                ". Please verify the certificate matches the one used to sign the SAML response.", e);
        } catch (SsoAuthenticationException e) {
            throw e; // Re-throw our custom exceptions
        } catch (Exception e) {
            log.error("Failed to validate SAML response: {}", e.getMessage(), e);
            throw new SsoAuthenticationException("Failed to validate SAML response: " + e.getMessage() + 
                ". Error type: " + e.getClass().getSimpleName(), e);
        }
    }

    /**
     * Extracts user information from SAML assertions.
     *
     * @param samlResponse the SAML response containing assertions
     * @return map of user attributes
     */
    private static Map<String, Object> extractUserInfo(Response samlResponse) {
        Map<String, Object> userInfo = new HashMap<>();
        
        if (samlResponse.getAssertions().isEmpty()) {
            log.warn("SAML response contains no assertions");
            return userInfo;
        }
        
        log.debug("Extracting user info from {} assertion(s)", samlResponse.getAssertions().size());
        
        Assertion assertion = samlResponse.getAssertions().get(0);
        
        // Extract subject
        extractSubject(userInfo, assertion);
        
        // Extract attributes from AttributeStatement
        extractAttributes(userInfo, assertion);
        
        // Extract authentication context
        extractAuthnContext(userInfo, assertion);
        
        // Extract issuer
        extractIssuer(userInfo, assertion);
        
        // Extract conditions
        extractConditions(userInfo, assertion);
        
        return userInfo;
    }
    
    private static void extractSubject(Map<String, Object> userInfo, Assertion assertion) {
        Subject subject = assertion.getSubject();
        if (subject != null && subject.getNameID() != null) {
            userInfo.put("nameId", subject.getNameID().getValue());
            userInfo.put("nameIdFormat", subject.getNameID().getFormat());
        }
    }
    
    private static void extractAttributes(Map<String, Object> userInfo, Assertion assertion) {
        AttributeStatement attributeStatement = assertion.getAttributeStatements().stream()
            .findFirst()
            .orElse(null);
        
        if (attributeStatement != null) {
            for (Attribute attribute : attributeStatement.getAttributes()) {
                extractAttributeValue(userInfo, attribute);
            }
        }
    }
    
    private static void extractAttributeValue(Map<String, Object> userInfo, Attribute attribute) {
        String attributeName = attribute.getName();
        if (attribute.getAttributeValues().isEmpty()) {
            return;
        }
        
        try {
            String attributeValue = getAttributeValue(attribute);
            
            if (attributeValue != null && !attributeValue.trim().isEmpty()) {
                userInfo.put(attributeName, attributeValue);
                mapCommonAttributes(userInfo, attributeName, attributeValue);
            } else {
                log.warn("Could not extract value for attribute: {}", attributeName);
            }
        } catch (Exception e) {
            log.warn("Failed to extract value for attribute {}: {}", attributeName, e.getMessage());
        }
    }
    
    private static String getAttributeValue(Attribute attribute) {
        org.opensaml.core.xml.XMLObject attrValue = attribute.getAttributeValues().get(0);
        if (attrValue == null) {
            return null;
        }
        
        // Method 1: Try to get text content from DOM
        if (attrValue.getDOM() != null) {
            return attrValue.getDOM().getTextContent();
        }
        
        // Method 2: Try to get value directly if it's a simple type
        if (attrValue instanceof org.opensaml.saml.saml2.core.AttributeValue samlAttrValue 
            && samlAttrValue.getDOM() != null) {
            return samlAttrValue.getDOM().getTextContent();
        }
        
        // Method 3 & 4: Fallback to string representation
        return attrValue.toString();
    }
    
    private static void extractAuthnContext(Map<String, Object> userInfo, Assertion assertion) {
        AuthnStatement authnStatement = assertion.getAuthnStatements().stream()
            .findFirst()
            .orElse(null);
        
        if (authnStatement != null && authnStatement.getAuthnContext() != null) {
            AuthnContext authnContext = authnStatement.getAuthnContext();
            if (authnContext.getAuthnContextClassRef() != null) {
                userInfo.put("authnContextClassRef", authnContext.getAuthnContextClassRef().getAuthnContextClassRef());
            }
        }
    }
    
    private static void extractIssuer(Map<String, Object> userInfo, Assertion assertion) {
        if (assertion.getIssuer() != null) {
            userInfo.put("issuer", assertion.getIssuer().getValue());
        }
    }
    
    private static void extractConditions(Map<String, Object> userInfo, Assertion assertion) {
        if (assertion.getConditions() != null) {
            Conditions conditions = assertion.getConditions();
            if (conditions.getNotBefore() != null) {
                userInfo.put("notBefore", conditions.getNotBefore().toString());
            }
            if (conditions.getNotOnOrAfter() != null) {
                userInfo.put("notOnOrAfter", conditions.getNotOnOrAfter().toString());
            }
        }
    }

    /**
     * Extracts the status message from a SAML Status object.
     *
     * @param status the SAML Status object
     * @return the status message, or "Unknown error" if extraction fails
     */
    private static String extractStatusMessage(Status status) {
        if (status.getStatusMessage() == null) {
            return "Unknown error";
        }
        
        try {
            // In OpenSAML 3.x, StatusMessage text is accessed via XMLObject text content
            org.opensaml.core.xml.XMLObject statusMsgObj = status.getStatusMessage();
            if (statusMsgObj != null && statusMsgObj.getDOM() != null) {
                return statusMsgObj.getDOM().getTextContent();
            }
        } catch (Exception e) {
            log.debug("Could not extract status message: {}", e.getMessage());
            // Use default message
        }
        
        return "Unknown error";
    }

    private static final String ATTR_EMAIL = "email";
    
    /**
     * Maps common SAML attribute names to standard user information fields.
     */
    private static void mapCommonAttributes(Map<String, Object> userInfo, String attributeName, String attributeValue) {
        switch (attributeName.toLowerCase()) {
            case "emailaddress", ATTR_EMAIL, "mail", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress":
                userInfo.put(ATTR_EMAIL, attributeValue);
                break;
            case "givenname", "firstname", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname":
                userInfo.put("firstName", attributeValue);
                break;
            case "surname", "lastname", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname":
                userInfo.put("lastName", attributeValue);
                break;
            case "name", "displayname", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name":
                userInfo.put("displayName", attributeValue);
                break;
            case "userprincipalname", "upn", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/upn":
                userInfo.put("userPrincipalName", attributeValue);
                userInfo.putIfAbsent(ATTR_EMAIL, attributeValue);
                break;
            case "objectidentifier", "objectid", "http://schemas.microsoft.com/identity/claims/objectidentifier", "http://schemas.microsoft.com/identity/claims/objectidentifer":
                userInfo.put("userId", attributeValue);
                break;
            case "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier":
                userInfo.put("nameId", attributeValue);
                userInfo.putIfAbsent("userId", attributeValue);
                break;
            case "http://schemas.microsoft.com/identity/claims/tenantid":
                userInfo.put("tenantId", attributeValue);
                break;
            case "http://schemas.microsoft.com/identity/claims/identityprovider":
                userInfo.put("identityProvider", attributeValue);
                break;
            default:
                // Unknown attribute - ignore
                break;
        }
    }

    
    /**
     * Parses an X.509 certificate from PEM format string.
     *
     * @param certificatePem the certificate in PEM format
     * @return X509Certificate object
     * @throws SsoAuthenticationException if parsing fails
     */
    private static X509Certificate parseCertificate(String certificatePem) throws SsoAuthenticationException {
        try {
            // Clean up certificate string (remove headers, whitespace, etc.)
            String cleanedCert = certificatePem
                .replace("-----BEGIN CERTIFICATE-----", "")
                .replace("-----END CERTIFICATE-----", "")
                .replaceAll("\\s", "");
            
            byte[] certBytes = Base64.getDecoder().decode(cleanedCert);
            
            java.security.cert.CertificateFactory factory = 
                java.security.cert.CertificateFactory.getInstance("X.509");
            InputStream certInputStream = new ByteArrayInputStream(certBytes);
            return (X509Certificate) factory.generateCertificate(certInputStream);
        } catch (Exception e) {
            log.error("Failed to parse certificate", e);
            throw new SsoAuthenticationException("Failed to parse certificate: " + e.getMessage(), e);
        }
    }

   
}

