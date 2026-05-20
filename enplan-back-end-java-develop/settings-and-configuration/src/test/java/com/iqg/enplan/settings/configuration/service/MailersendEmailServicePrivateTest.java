package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.model.EmailGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.EmailGatewayCredentialsRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Method;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
class MailersendEmailServicePrivateTest {

    @Mock
    private EmailGatewayCredentialsRepository credentialsRepository;

    @InjectMocks
    private MailersendEmailService service;

    private Object invoke(String name, Class<?>[] types, Object[] args) throws Exception {
        Method m = MailersendEmailService.class.getDeclaredMethod(name, types);
        m.setAccessible(true);
        return m.invoke(service, args);
    }

    @Test
    @DisplayName("buildUserFriendlyError covers main branches")
    void testBuildUserFriendlyErrorBranches() throws Exception {
        String res401 = (String) invoke("buildUserFriendlyError", new Class[]{int.class, String.class, String.class, String.class}, new Object[]{401, "Unauthorized", "from@example.com", "{}"});
        assertNotNull(res401);

        String res403 = (String) invoke("buildUserFriendlyError", new Class[]{int.class, String.class, String.class, String.class}, new Object[]{403, "Forbidden", "from@example.com", "{}"});
        assertNotNull(res403);

        String verifyMsg = "Domain must be verified";
        String res422domain = (String) invoke("buildUserFriendlyError", new Class[]{int.class, String.class, String.class, String.class}, new Object[]{422, verifyMsg, "noreply@test-abc123.mlsender.net", "{}"});
        assertNotNull(res422domain);

        String fromMsg = "Invalid from email";
        String res422from = (String) invoke("buildUserFriendlyError", new Class[]{int.class, String.class, String.class, String.class}, new Object[]{422, fromMsg, "from@example.com", "{}"});
        assertNotNull(res422from);

        String res500 = (String) invoke("buildUserFriendlyError", new Class[]{int.class, String.class, String.class, String.class}, new Object[]{500, "Server error", "from@example.com", "{\"anything\":true}"});
        assertNotNull(res500);
    }

    @Test
    @DisplayName("buildDetailedError variations")
    void testBuildDetailedErrorVariations() throws Exception {
        String jsonMsg = "{\"message\": \"Top message\"}";
        String out1 = (String) invoke("buildDetailedError", new Class[]{String.class}, new Object[]{jsonMsg});
        assertNotNull(out1);

        String jsonArray = "{\"errors\": [{\"message\": \"Err1\", \"field\": \"f1\"}]}";
        String out2 = (String) invoke("buildDetailedError", new Class[]{String.class}, new Object[]{jsonArray});
        assertNotNull(out2);

        String jsonObj = "{\"errors\": {\"from\": [\"must verify\"]}}";
        String out3 = (String) invoke("buildDetailedError", new Class[]{String.class}, new Object[]{jsonObj});
        assertNotNull(out3);

        String out4 = (String) invoke("buildDetailedError", new Class[]{String.class}, new Object[]{"not-json"});
        assertNotNull(out4);
    }

    @Test
    @DisplayName("parseErrorResponse and validation variations")
    void testParseErrorResponses() throws Exception {
        String msgJson = "{\"message\": \"Hello\"}";
        String parsed = (String) invoke("parseErrorResponse", new Class[]{String.class}, new Object[]{msgJson});
        assertEquals("Hello", parsed);

        String errorsArray = "{\"errors\": [{\"message\": \"ErrA\"}]}";
        String parsed2 = (String) invoke("parseErrorResponse", new Class[]{String.class}, new Object[]{errorsArray});
        assertNotNull(parsed2);

        String invalid = (String) invoke("parseErrorResponseForValidation", new Class[]{String.class}, new Object[]{"not-json"});
        assertNotNull(invalid);
    }

    @Test
    @DisplayName("parseErrorsNode array and object")
    void testParseErrorsNodeArrayAndObject() throws Exception {
        String arr = "{\"errors\": [{\"message\": \"ErrA\", \"field\": \"fA\"}]}";
        String parsedArr = (String) invoke("parseErrorResponseForValidation", new Class[]{String.class}, new Object[]{arr});
        assertNotNull(parsedArr);

        String obj = "{\"errors\": {\"from\": [\"must verify\"], \"other\": \"single\"}}";
        String parsedObj = (String) invoke("parseErrorResponseForValidation", new Class[]{String.class}, new Object[]{obj});
        assertNotNull(parsedObj);
    }

    @Test
    @DisplayName("buildErrorMessage branches")
    void testBuildErrorMessageBranches() throws Exception {
        String det = "detailed-info";
        String resp = "{\"anything\":true}";
        String m401 = (String) invoke("buildErrorMessage", new Class[]{int.class, String.class, String.class}, new Object[]{401, det, resp});
        assertNotNull(m401);
        assertTrue(m401.toLowerCase().contains("401") || m401.toLowerCase().contains("invalid"));

        String m403 = (String) invoke("buildErrorMessage", new Class[]{int.class, String.class, String.class}, new Object[]{403, det, resp});
        assertNotNull(m403);
        assertTrue(m403.toLowerCase().contains("403") || m403.toLowerCase().contains("forbidden"));

        String m422 = (String) invoke("buildErrorMessage", new Class[]{int.class, String.class, String.class}, new Object[]{422, det, resp});
        assertNotNull(m422);
        assertTrue(m422.toLowerCase().contains("422") || m422.toLowerCase().contains("validation"));

        String m429 = (String) invoke("buildErrorMessage", new Class[]{int.class, String.class, String.class}, new Object[]{429, det, resp});
        assertNotNull(m429);
        assertTrue(m429.toLowerCase().contains("429") || m429.toLowerCase().contains("rate"));

        String m500 = (String) invoke("buildErrorMessage", new Class[]{int.class, String.class, String.class}, new Object[]{500, det, resp});
        assertNotNull(m500);
        assertTrue(m500.toLowerCase().contains("api error") || m500.toLowerCase().contains("status"));
    }

    @Test
    @DisplayName("determineFromEmail covers idpUrl and default fallback")
    void testDetermineFromEmail() throws Exception {
        EmailGatewayCredentials cred = new EmailGatewayCredentials();
        cred.setIdpUrl("noreply@example.com");
        String from1 = (String) invoke("determineFromEmail", new Class[]{String.class, EmailGatewayCredentials.class}, new Object[]{null, cred});
        assertEquals("noreply@example.com", from1);

        EmailGatewayCredentials cred2 = new EmailGatewayCredentials();
        cred2.setIdpUrl(null);
        String from2 = (String) invoke("determineFromEmail", new Class[]{String.class, EmailGatewayCredentials.class}, new Object[]{null, cred2});
        assertTrue(from2.contains("mailersend") || from2.contains("trial"));
    }

    @Test
    @DisplayName("extractAndLogMessageId handles invalid JSON and message_id")
    void testExtractAndLogMessageIdVariants() throws Exception {
        invoke("extractAndLogMessageId", new Class[]{String.class, String.class}, new Object[]{"not-json", "to@example.com"});
        invoke("extractAndLogMessageId", new Class[]{String.class, String.class}, new Object[]{"{\"message_id\":\"MSG123\"}", "to@example.com"});
    }

    @Test
    @DisplayName("validateFromEmail accepts trial domain formats")
    void testValidateFromEmailTrialDomain() throws Exception {
        String input = "noreply@trial-abc123.mailersend.net";
        String result = (String) invoke("validateFromEmail", new Class[]{String.class}, new Object[]{input});
        assertEquals(input, result);
    }

    @Test
    @DisplayName("parseErrorResponse returns raw response for non-JSON")
    void testParseErrorResponseNonJson() throws Exception {
        String raw = "not-json";
        String parsed = (String) invoke("parseErrorResponse", new Class[]{String.class}, new Object[]{raw});
        assertEquals(raw, parsed);
    }
}
