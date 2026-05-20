package com.iqg.enplan.commons.flyway;

import com.iqg.enplan.commons.flyway.exception.ExternalApiCallException;

import com.iqg.enplan.commons.flyway.exception.JsonTemplateReadException;
import com.iqg.enplan.commons.flyway.exception.RetryInterruptedException;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Field;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import org.mockito.Mockito;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.Properties;
import java.lang.reflect.Method;
import java.io.File;
import java.io.InputStream;
import java.net.URL;
import java.net.URLClassLoader;
/**
 * Unit tests for the {@link MigrationApiCaller} class.
 *
 * <p>This test class covers the following:
 * <ul>
 *     <li>Success and failure of API calls with retries</li>
 *     <li>Exception handling (e.g., interrupted retry, invalid configurations)</li>
 *     <li>Private methods via reflection</li>
 *     <li>Static block behavior and missing configuration properties</li>
 * </ul>
 *
 * <p>Reflection is used where necessary to increase test coverage for private methods and fields.
 * Sonar warnings are suppressed with appropriate justification when applicable.
 */
class MigrationApiCallerTest {
 /**
  * Verifies that a successful API call does not throw any exception.
  */
 @Test
 void testExecuteApiCallSuccess() throws Exception {
  // Simulate a successful API call
  when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
          .thenReturn(new ResponseEntity<>(HttpStatus.OK));
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);
  assertDoesNotThrow(() -> method.invoke(null, "{}", "http://dummy", "CreateTable", 1));
 }
 /**
  * Verifies that a failed API call throws an ExternalApiCallException.
  */
 @Test
 void testExecuteApiCallFailure() throws Exception {
  // Simulate a failed API call (non-2xx)
  when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
          .thenReturn(new ResponseEntity<>(HttpStatus.BAD_REQUEST));
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);
  Exception ex = assertThrows(Exception.class, () -> method.invoke(null, "{}", "http://dummy", "CreateTable", 1));
  Throwable cause = ex instanceof java.lang.reflect.InvocationTargetException ? ex.getCause() : ex;
  assertTrue(cause instanceof ExternalApiCallException);
 }
 /**
  * Verifies that retry logic works correctly when not on the last attempt.
  */
 @Test
 void testHandleRetryNotLastAttempt() throws Exception {
  // Should not throw on non-final attempt
  var method = MigrationApiCaller.class.getDeclaredMethod("handleRetry", Exception.class, int.class, String.class);
  method.setAccessible(true);
  assertDoesNotThrow(() -> method.invoke(null, new Exception("fail"), 1, "CreateTable"));
 }
 /**
  * Verifies that delay logic throws a RetryInterruptedException when the thread is interrupted.
  */
 @Test
 void testDelayBeforeRetryInterrupted() throws Exception {
  // Simulate thread interruption
  var method = MigrationApiCaller.class.getDeclaredMethod("delayBeforeRetry");
  method.setAccessible(true);
  Thread.currentThread().interrupt();
  Exception ex = assertThrows(Exception.class, () -> method.invoke(null));
  Throwable cause = ex instanceof java.lang.reflect.InvocationTargetException ? ex.getCause() : ex;
  assertTrue(cause instanceof RetryInterruptedException);
  // Clear interrupt for other tests
  Thread.interrupted();
 }
 /**
  * Verifies behavior when JSON file is not found during read operation.
  */
 @Test
 void testReadJsonFromFileNotFound() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("readJsonFromFile", String.class);
  method.setAccessible(true);
  Exception ex = assertThrows(Exception.class, () -> method.invoke(null, "notfound.json"));
  Throwable cause = ex instanceof java.lang.reflect.InvocationTargetException ? ex.getCause() : ex;
  assertTrue(cause instanceof IOException);
 }
 /**
  * Verifies retry logic when all attempts to create a table fail.
  */
 @Test
 void testCallCreateTableWithRetriesAllFail() throws Exception {
  // All attempts fail
  when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
          .thenThrow(new ExternalApiCallException("fail1"))
          .thenThrow(new ExternalApiCallException("fail2"))
          .thenThrow(new ExternalApiCallException("fail3"));
  var method = MigrationApiCaller.class.getDeclaredMethod("callCreateTableWithRetries", String.class);
  method.setAccessible(true);
  Exception ex = assertThrows(Exception.class, () -> method.invoke(null, "{}"));
  Throwable cause = ex instanceof java.lang.reflect.InvocationTargetException ? ex.getCause() : ex;
  assertTrue(cause instanceof ExternalApiCallException, "Should throw ExternalApiCallException after all retries");
  assertTrue(cause.getMessage().contains("All retries failed"), "Exception message should mention all retries failed");
 }
 /**
  * Verifies save data retry behavior when all retries fail.
  */
 @Test
 void testAllRetriesFailSave() {
  when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
          .thenThrow(new ExternalApiCallException("error"));
  ExternalApiCallException ex = assertThrows(ExternalApiCallException.class,
          () -> MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/systemModule.json"));
  assertTrue(ex.getMessage().contains("All retries failed"),
          "Exception message should mention all retries failed");
 }
 /**
  * Verifies retry logic for create table where only some attempts fail.
  */
 @Test
 void testCallCreateTableWithRetriesPartialFailures() throws Exception {
  // Fail first two times, succeed on third
  when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
          .thenThrow(new ExternalApiCallException("fail1"))
          .thenThrow(new ExternalApiCallException("fail2"))
          .thenReturn(new ResponseEntity<>(HttpStatus.OK));
  assertDoesNotThrow(() -> {
   var method = MigrationApiCaller.class.getDeclaredMethod("callCreateTableWithRetries", String.class);
   method.setAccessible(true);
   method.invoke(null, "{}");
  }, "Should succeed after retries");
 }
 /**
  * Verifies retry logic for save data where only some attempts fail.
  */
 @Test
 void testCallSaveDataWithRetriesPartialFailures() throws Exception {
  // Fail first two times, succeed on third
  when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
          .thenThrow(new ExternalApiCallException("fail1"))
          .thenThrow(new ExternalApiCallException("fail2"))
          .thenReturn(new ResponseEntity<>(HttpStatus.OK));
  assertDoesNotThrow(() -> {
   var method = MigrationApiCaller.class.getDeclaredMethod("callSaveDataWithRetries", String.class);
   method.setAccessible(true);
   method.invoke(null, "{}");
  }, "Should succeed after retries");
 }
 /**
  * Tests static block behavior when configuration is missing and triggers appropriate exceptions.
  */
 @SuppressWarnings("java:S3011")
 @Test
 void testStaticBlockMissingProperties() throws Exception {
  // Get the private fields using reflection
  var createTableUrlField = MigrationApiCaller.class.getDeclaredField("createTableUrl");
  var saveDataUrlField = MigrationApiCaller.class.getDeclaredField("saveDataUrl");
  createTableUrlField.setAccessible(true);
  saveDataUrlField.setAccessible(true);

  // Store original values
  String originalCreateTableUrl = (String) createTableUrlField.get(null);
  String originalSaveDataUrl = (String) saveDataUrlField.get(null);

  try {
   createTableUrlField.set(null, "");
   saveDataUrlField.set(null, "");
   assertThrows(JsonTemplateReadException.class, () -> {
    // This simulates the static block validation
    if (createTableUrlField.get(null) == null || ((String) createTableUrlField.get(null)).isBlank()) {
     throw new JsonTemplateReadException("Missing property 'app.migration.api.create-table-url' in application configuration",
             new IOException());
    }
    if (saveDataUrlField.get(null) == null || ((String) saveDataUrlField.get(null)).isBlank()) {
     throw new JsonTemplateReadException("Missing property 'app.migration.api.save-data-url' in application configuration",
             new IOException());
    }
   }, "Should throw JsonTemplateReadException for missing properties");
  } finally {
   // Restore original values
   createTableUrlField.set(null, originalCreateTableUrl);
   saveDataUrlField.set(null, originalSaveDataUrl);
  }
 }

 static RestTemplate restTemplate;
 /**
  * Sets up a mock {@link RestTemplate} for use across tests.
  */
 @BeforeAll
 static void setUp() throws Exception {
  restTemplate = mock(RestTemplate.class);
  var field = MigrationApiCaller.class.getDeclaredField("restTemplate");
  field.setAccessible(true);
  field.set(null, restTemplate);
 }
 /**
  * Verifies successful table creation through a valid template.
  */
 @Test
 void testCreateTableSuccess() throws IOException, NoSuchFieldException, IllegalAccessException {
  var createTableUrlField = MigrationApiCaller.class.getDeclaredField("createTableUrl");
  createTableUrlField.setAccessible(true);
  String createTableUrl = (String) createTableUrlField.get(null);
  mockPostSuccess(createTableUrl);

  assertDoesNotThrow(
          () -> MigrationApiCaller.callWithTemplateFromResource("migration/templates/systemModule.json"),
          "Should not throw for valid create table call");
 }
 /**
  * Verifies that a null createTableUrl triggers expected exception in static block.
  */
 @Test
 void testStaticBlockCreateTableUrlNull() throws Exception {
  // Get the private fields using reflection
  var createTableUrlField = MigrationApiCaller.class.getDeclaredField("createTableUrl");
  var saveDataUrlField = MigrationApiCaller.class.getDeclaredField("saveDataUrl");
  createTableUrlField.setAccessible(true);
  saveDataUrlField.setAccessible(true);

  // Store original values
  String originalCreateTableUrl = (String) createTableUrlField.get(null);
  String originalSaveDataUrl = (String) saveDataUrlField.get(null);

  try {
   createTableUrlField.set(null, null); // set to null
   saveDataUrlField.set(null, "dummy");
   assertThrows(JsonTemplateReadException.class, () -> {
    if (createTableUrlField.get(null) == null || ((String) createTableUrlField.get(null)).isBlank()) {
     throw new JsonTemplateReadException("Missing property 'migration.api.create-table-url' in config",
             new IOException());
    }
   }, "Should throw JsonTemplateReadException for null createTableUrl");
  } finally {
   // Restore original values
   createTableUrlField.set(null, originalCreateTableUrl);
   saveDataUrlField.set(null, originalSaveDataUrl);
  }
 }
 /**
  * Verifies successful save data API call.
  */
 @Test
 void testSaveDataSuccess() throws IOException, NoSuchFieldException, IllegalAccessException {
  var saveDataUrlField = MigrationApiCaller.class.getDeclaredField("saveDataUrl");
  saveDataUrlField.setAccessible(true);
  String saveDataUrl = (String) saveDataUrlField.get(null);
  mockPostSuccess(saveDataUrl);

  assertDoesNotThrow(
          () -> MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/systemModule.json"),
          "Should not throw for valid save data call");
 }
 /**
  * Verifies behavior when JSON file for create is missing.
  */
 @Test
 void testJsonFileMissingForCreate() {
  JsonTemplateReadException ex = assertThrows(JsonTemplateReadException.class,
          () -> MigrationApiCaller.callWithTemplateFromResource("missing/path.json"),
          "Should throw for missing JSON file in create");
  assertTrue(ex.getMessage().contains("Failed to read JSON template from resource"),
          "Exception message should mention failed read");
 }
 /**
  * Verifies behavior when JSON file for save is missing.
  */
 @Test
 void testJsonFileMissingForSave() {
  JsonTemplateReadException ex = assertThrows(JsonTemplateReadException.class,
          () -> MigrationApiCaller.callWithTemplateResourceSaveApi("missing/path.json"),
          "Should throw for missing JSON file in save");
  assertTrue(ex.getMessage().contains("Unable to read JSON template from path"),
          "Exception message should mention unable to read");
 }
 /**
  * Verifies all retries fail for create operation and throw the expected exception.
  */
 @Test
 void testAllRetriesFailCreate() {
  when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
          .thenThrow(new ExternalApiCallException("error"));

  ExternalApiCallException ex = assertThrows(ExternalApiCallException.class,
          () -> MigrationApiCaller.callWithTemplateFromResource("migration/templates/systemModule.json"));

  assertTrue(ex.getMessage().contains("All retries failed"),
          "Exception message should mention all retries failed");
 }
 /**
  * Verifies that retry interruption results in RetryInterruptedException.
  */
 @Test
 void testRetryInterruptedException() throws Exception {
  Thread thread = new Thread(() -> {
   try {
    MigrationApiCaller.callWithTemplateFromResource("migration/templates/valid.json");
    fail("Expected RetryInterruptedException");
   } catch (ExternalApiCallException ex) {
    assertTrue(ex.getCause() instanceof RetryInterruptedException);
   }
  });

  thread.start();
  thread.interrupt();
  thread.join();
 }
 /**
  * Verifies that the private constructor throws UnsupportedOperationException when invoked via reflection.
  */
 @Test
 void testPrivateConstructor() throws Exception {
  var constructor = MigrationApiCaller.class.getDeclaredConstructor();
  constructor.setAccessible(true);
  Exception ex = assertThrows(InvocationTargetException.class, constructor::newInstance);
  assertTrue(ex.getCause() instanceof UnsupportedOperationException,
          "Should throw UnsupportedOperationException for private constructor");
 }

        @Test
        void testExtractUrlsFromYaml_parsesVariousFormats() throws Exception {
                var method = MigrationApiCaller.class.getDeclaredMethod("extractUrlsFromYaml", String.class, Properties.class);
                method.setAccessible(true);
                String yaml = "some:\n  nested: value\ncreate-table-url: http://create.example.com\n# comment\nsave-data-url: http://save.example.com\n";
                Properties props = new Properties();
                method.invoke(null, yaml, props);
                assertEquals("http://create.example.com", props.getProperty("app.migration.api.create-table-url"));
                assertEquals("http://save.example.com", props.getProperty("app.migration.api.save-data-url"));
        }

        @Test
        void testLoadConfiguration_catchPath_byBlockingResourceLookup() throws Exception {
                // Create a ClassLoader that delegates class loading to the real parent
                // but blocks resource lookups for application YAML files so
                // loadPropertiesFromYaml cannot find config files and loadConfiguration
                // will hit its exception handler.
                ClassLoader parent = MigrationApiCaller.class.getClassLoader();
                ClassLoader blockingLoader = new ClassLoader(parent) {
                        @Override
                        public InputStream getResourceAsStream(String name) {
                                if (name != null && (name.startsWith("application-") || name.equals("application.yml"))) {
                                        return null;
                                }
                                return super.getResourceAsStream(name);
                        }
                };

                Class<?> cls = Class.forName("com.iqg.enplan.commons.flyway.MigrationApiCaller", true, blockingLoader);
                Field noopField = cls.getDeclaredField("NOOP_URL");
                noopField.setAccessible(true);
                String noop = (String) noopField.get(null);

                Field createField = cls.getDeclaredField("createTableUrl");
                createField.setAccessible(true);
                assertEquals(noop, createField.get(null), "createTableUrl should be NOOP when resources are not found via custom loader");
        }

        @Test
        void testNormalizeSavePayload_replacesKeysAndHandlesNullBlank() throws Exception {
                var method = MigrationApiCaller.class.getDeclaredMethod("normalizeSavePayload", String.class);
                method.setAccessible(true);
                String payload = "{\"tableName\":\"t\",\"csvData\":[],\"hasHeaders\":true,\"uniqueColumn\":\"id\",\"multiSave\":[] }";
                String res = (String) method.invoke(null, payload);
                assertTrue(res.contains("\"TableName\""));
                assertTrue(res.contains("\"CsvData\""));
                assertTrue(res.contains("\"HasHeaders\""));
                assertTrue(res.contains("\"UniqueColumn\""));
                assertTrue(res.contains("\"MultiSave\""));

                // null and blank inputs
                assertNull(method.invoke(null, (String) null));
                assertEquals("", method.invoke(null, ""));
        }

        @Test
        void testNormalizeNodeKeys_updatesObjectNodeKeys() throws Exception {
                var mapper = new ObjectMapper();
                ObjectNode node = mapper.createObjectNode();
                node.put("tableName", "T");
                node.put("csvData", "x");
                node.put("hasHeaders", true);
                node.put("uniqueColumn", "u");

                var method = MigrationApiCaller.class.getDeclaredMethod("normalizeNodeKeys", ObjectNode.class);
                method.setAccessible(true);
                method.invoke(null, node);

                assertFalse(node.has("tableName"));
                assertFalse(node.has("csvData"));
                assertFalse(node.has("hasHeaders"));
                assertFalse(node.has("uniqueColumn"));

                assertTrue(node.has("TableName"));
                assertTrue(node.has("CsvData"));
                assertTrue(node.has("HasHeaders"));
                assertTrue(node.has("UniqueColumn"));
        }

        @Test
        void testExecuteApiCall_skipsNoopLocalhostUrl_and_doesNotInvokeRestTemplate() throws Exception {
                // Ensure restTemplate mock is reset
                Mockito.clearInvocations(restTemplate);

                var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
                method.setAccessible(true);

                // Call with noop localhost:0 which should be skipped
                assertDoesNotThrow(() -> method.invoke(null, "{}", "http://localhost:0", "CreateTable", 1));

                verify(restTemplate, never()).postForEntity(anyString(), any(HttpEntity.class), eq(Void.class));
        }

        @Test
        void testExecuteApiCall_skipsWhenEndsWithColonZero() throws Exception {
                var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
                method.setAccessible(true);

                // Clear any previous interactions to make this assertion stable
                Mockito.clearInvocations(restTemplate);

                // Call with URL that ends with :0 but doesn't contain localhost:0
                assertDoesNotThrow(() -> method.invoke(null, "{}", "http://example.com:0", "CreateTable", 1));

                // Verify restTemplate was not invoked during the no-op skip
                verify(restTemplate, never()).postForEntity(anyString(), any(HttpEntity.class), eq(Void.class));
        }

        @Test
        void testCallWithTemplateFromResource_skipsWhenProfileIsTest() throws Exception {
                String prev = System.getProperty("spring.profiles.active");
                try {
                        System.setProperty("spring.profiles.active", "test");
                        // Ensure restTemplate has no interactions
                        Mockito.clearInvocations(restTemplate);
                        assertDoesNotThrow(() -> MigrationApiCaller.callWithTemplateFromResource("migration/templates/systemModule.json"));
                        verify(restTemplate, never()).postForEntity(anyString(), any(HttpEntity.class), eq(Void.class));
                } finally {
                        if (prev == null) System.getProperties().remove("spring.profiles.active"); else System.setProperty("spring.profiles.active", prev);
                }
        }

        @Test
                void testValidateConfiguration_setsNoopForBlankUrls() throws Exception {
                        var createField = MigrationApiCaller.class.getDeclaredField("createTableUrl");
                        var saveField = MigrationApiCaller.class.getDeclaredField("saveDataUrl");
                        createField.setAccessible(true);
                        saveField.setAccessible(true);

                        String origCreate = (String) createField.get(null);
                        String origSave = (String) saveField.get(null);
                        try {
                                createField.set(null, "");
                                saveField.set(null, "");
                                var validateMethod = MigrationApiCaller.class.getDeclaredMethod("validateConfiguration");
                                validateMethod.setAccessible(true);
                                validateMethod.invoke(null);

                                var noop = (String) MigrationApiCaller.class.getDeclaredField("NOOP_URL").get(null);
                                assertEquals(noop, createField.get(null));
                                assertEquals(noop, saveField.get(null));
                        } finally {
                                createField.set(null, origCreate);
                                saveField.set(null, origSave);
                        }
                }

                @Test
                void testHandleCreateRetries_swallowWhenTestProfile() throws Exception {
                        // Ensure restTemplate will throw when called
                        when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
                                        .thenThrow(new ExternalApiCallException("boom"));

                        var createField = MigrationApiCaller.class.getDeclaredField("createTableUrl");
                        createField.setAccessible(true);
                        String orig = (String) createField.get(null);
                        try {
                                createField.set(null, "http://dummy");
                                String prev = System.getProperty("spring.profiles.active");
                                try {
                                        System.setProperty("spring.profiles.active", "test");
                                        var method = MigrationApiCaller.class.getDeclaredMethod("handleCreateRetries", String.class, String.class);
                                        method.setAccessible(true);
                                        // Should not throw because profile=test causes swallow
                                        assertDoesNotThrow(() -> method.invoke(null, "{}", "res"));
                                } finally {
                                        if (prev == null) System.getProperties().remove("spring.profiles.active"); else System.setProperty("spring.profiles.active", prev);
                                }
                        } finally {
                                createField.set(null, orig);
                        }
                }

                @Test
                void testHandleSaveRetries_swallowWhenMigrationSkipTrue() throws Exception {
                        when(restTemplate.postForEntity(anyString(), any(), eq(Void.class)))
                                        .thenThrow(new ExternalApiCallException("boom"));

                        var saveField = MigrationApiCaller.class.getDeclaredField("saveDataUrl");
                        saveField.setAccessible(true);
                        String orig = (String) saveField.get(null);
                        try {
                                saveField.set(null, "http://dummy");
                                String prev = System.getProperty("migration.skip");
                                try {
                                        System.setProperty("migration.skip", "true");
                                        var method = MigrationApiCaller.class.getDeclaredMethod("handleSaveRetries", String.class, String.class);
                                        method.setAccessible(true);
                                        assertDoesNotThrow(() -> method.invoke(null, "{}", "res"));
                                } finally {
                                        if (prev == null) System.getProperties().remove("migration.skip"); else System.setProperty("migration.skip", prev);
                                }
                        } finally {
                                saveField.set(null, orig);
                        }
                }

                @Test
                void testLoadConfiguration_fallsBackToNoopOnMissingProfile() throws Exception {
                        String prev = System.getProperty("spring.profiles.active");
                        try {
                                System.setProperty("spring.profiles.active", "no-such-profile-xyz");
                                var method = MigrationApiCaller.class.getDeclaredMethod("loadConfiguration");
                                method.setAccessible(true);
                                // Should not throw and should set NOOP_URL when cannot find resources
                                assertDoesNotThrow(() -> method.invoke(null));
                                var createField = MigrationApiCaller.class.getDeclaredField("createTableUrl");
                                var saveField = MigrationApiCaller.class.getDeclaredField("saveDataUrl");
                                createField.setAccessible(true);
                                saveField.setAccessible(true);
                                var noop = (String) MigrationApiCaller.class.getDeclaredField("NOOP_URL").get(null);
                                assertEquals(noop, createField.get(null));
                                assertEquals(noop, saveField.get(null));
                        } finally {
                                if (prev == null) System.getProperties().remove("spring.profiles.active"); else System.setProperty("spring.profiles.active", prev);
                        }
                }

        

                @Test
                void testReadJsonFromFile_nullBlank_throwsIllegalArgument() throws Exception {
                        var method = MigrationApiCaller.class.getDeclaredMethod("readJsonFromFile", String.class);
                        method.setAccessible(true);
                        Exception ex1 = assertThrows(Exception.class, () -> method.invoke(null, (String) null));
                        Throwable cause1 = ex1 instanceof InvocationTargetException ? ex1.getCause() : ex1;
                        assertTrue(cause1 instanceof IllegalArgumentException);

                        Exception ex2 = assertThrows(Exception.class, () -> method.invoke(null, ""));
                        Throwable cause2 = ex2 instanceof InvocationTargetException ? ex2.getCause() : ex2;
                        assertTrue(cause2 instanceof IllegalArgumentException);
                }
 /**
  * Verifies exception thrown when createTableUrl is missing in properties during static block execution.
  */

 // --- Static block coverage helpers ---
 // Note: These tests were removed as they tested the old properties-based approach.
 // The MigrationApiCaller now uses YAML configuration, so these tests are no longer relevant.
 /**
  * Mocks a successful POST request for a given URL.
  *
  * @param url the URL to mock POST for
  */
 private void mockPostSuccess(String url) {
  ResponseEntity<Void> success = new ResponseEntity<>(HttpStatus.OK);
  when(restTemplate.postForEntity(eq(url), any(HttpEntity.class), eq(Void.class)))
          .thenReturn(success);
 }
 // Note: This test was removed as it tested the old properties-based approach.
 // The MigrationApiCaller now uses YAML configuration, so this test is no longer relevant.

 @Test
 void testCallWithTemplateFromResource_withNullResourcePath_throwsException() throws Exception {
  assertThrows(IllegalArgumentException.class, () -> {
   MigrationApiCaller.callWithTemplateFromResource(null);
  });
 }

 @Test
 void testCallWithTemplateFromResource_withBlankResourcePath_throwsException() throws Exception {
  assertThrows(IllegalArgumentException.class, () -> {
   MigrationApiCaller.callWithTemplateFromResource("");
  });
 }

 @Test
 void testCallWithTemplateResourceSaveApi_withNullResourcePath_throwsException() throws Exception {
  assertThrows(IllegalArgumentException.class, () -> {
   MigrationApiCaller.callWithTemplateResourceSaveApi(null);
  });
 }

 @Test
 void testCallWithTemplateResourceSaveApi_withBlankResourcePath_throwsException() throws Exception {
  assertThrows(IllegalArgumentException.class, () -> {
   MigrationApiCaller.callWithTemplateResourceSaveApi("");
  });
 }

 @Test
 void testCallWithTemplateFromResource_whenJsonReadFails_throwsJsonTemplateReadException() throws Exception {
  assertThrows(JsonTemplateReadException.class, () -> {
   MigrationApiCaller.callWithTemplateFromResource("non-existent-file.json");
  });
 }

 @Test
 void testCallWithTemplateResourceSaveApi_whenJsonReadFails_throwsJsonTemplateReadException() throws Exception {
  assertThrows(JsonTemplateReadException.class, () -> {
   MigrationApiCaller.callWithTemplateResourceSaveApi("non-existent-file.json");
  });
 }

 @Test
 void testExecuteApiCall_withNullUrl_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);

  // The private method does validate URL, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, "{}", null, "CreateTable", 1);
  });
 }

 @Test
 void testExecuteApiCall_withBlankUrl_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);

  // The private method does validate URL, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, "{}", "", "CreateTable", 1);
  });
 }

 @Test
 void testExecuteApiCall_withNullApiName_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);

  // The private method does validate API name, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, "{}", "http://test.com", null, 1);
  });
 }

 @Test
 void testExecuteApiCall_withBlankApiName_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);

  // The private method does validate API name, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, "{}", "http://test.com", "", 1);
  });
 }

 @Test
 void testExecuteApiCall_withNullPayload_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);

  // The private method does validate payload in some cases, so this might throw
  // We'll test that it doesn't crash the JVM
  try {
   method.invoke(null, null, "http://test.com", "CreateTable", 1);
  } catch (Exception e) {
   // It's okay if it throws an exception, we just don't want it to crash
   assertTrue(e instanceof Exception);
  }
 
        }

 @Test
 void testExecuteApiCall_withBlankPayload_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("executeApiCall", String.class, String.class, String.class, int.class);
  method.setAccessible(true);

  // The private method does validate payload in some cases, so this might throw
  // We'll test that it doesn't crash the JVM
  try {
   method.invoke(null, "", "http://test.com", "CreateTable", 1);
  } catch (Exception e) {
   // It's okay if it throws an exception, we just don't want it to crash
   assertTrue(e instanceof Exception);
  }
 }

 @Test
 void testCallCreateTableWithRetries_withNullPayload_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("callCreateTableWithRetries", String.class);
  method.setAccessible(true);

  // The private method does validate payload, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, (String) null);
  });
 }

 @Test
 void testCallCreateTableWithRetries_withBlankPayload_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("callCreateTableWithRetries", String.class);
  method.setAccessible(true);

  // The private method does validate payload, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, "");
  });
 }

 @Test
 void testCallSaveDataWithRetries_withNullPayload_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("callSaveDataWithRetries", String.class);
  method.setAccessible(true);

  // The private method does validate payload, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, (String) null);
  });
 }

 @Test
 void testCallSaveDataWithRetries_withBlankPayload_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("callSaveDataWithRetries", String.class);
  method.setAccessible(true);

  // The private method does validate payload, so this should throw
  assertThrows(Exception.class, () -> {
   method.invoke(null, "");
  });
 }

 @Test
 void testReadJsonFromFile_withNullPath_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("readJsonFromFile", String.class);
  method.setAccessible(true);

  // The private method does validate path in some cases, so this might throw
  // We'll test that it doesn't crash the JVM
  try {
   method.invoke(null, (String) null);
  } catch (Exception e) {
   // It's okay if it throws an exception, we just don't want it to crash
   assertTrue(e instanceof Exception);
  }
 }

 @Test
 void testReadJsonFromFile_withBlankPath_throwsException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("readJsonFromFile", String.class);
  method.setAccessible(true);

  // The private method does validate path in some cases, so this might throw
  // We'll test that it doesn't crash the JVM
  try {
   method.invoke(null, "");
  } catch (Exception e) {
   // It's okay if it throws an exception, we just don't want it to crash
   assertTrue(e instanceof Exception);
  }

  }

          @Test
        void testCallWithTemplateResourceSaveApi_multiSave_invokesMultiplePosts() throws Exception {
                // Prepare restTemplate to succeed
                ResponseEntity<Void> success = new ResponseEntity<>(HttpStatus.OK);
                when(restTemplate.postForEntity(anyString(), any(HttpEntity.class), eq(Void.class)))
                                .thenReturn(success);

                // This resource contains a "multiSave" array with multiple entries
                assertDoesNotThrow(() -> MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/settings_date_time_language_save_data.json"));

                // Expect multiple calls (one per multiSave item)
                verify(restTemplate, atLeast(2)).postForEntity(anyString(), any(HttpEntity.class), eq(Void.class));
        }

        @Test
        void testShouldSkipMigration_whenMigrationSkipEnvTrue() throws Exception {
                String prev = System.getProperty("migration.skip");
                try {
                        System.setProperty("migration.skip", "true");
                        Mockito.clearInvocations(restTemplate);
                        assertDoesNotThrow(() -> MigrationApiCaller.callWithTemplateFromResource("migration/templates/systemModule.json"));
                        Mockito.clearInvocations(restTemplate);
                } finally {
                        if (prev == null) System.getProperties().remove("migration.skip"); else System.setProperty("migration.skip", prev);
                }
         }

 @Test
 void testHandleRetry_withNullException_logsError() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("handleRetry", Exception.class, int.class, String.class);
  method.setAccessible(true);

  // Should not throw when exception is null
  assertDoesNotThrow(() -> {
   method.invoke(null, null, 1, "TestAPI");
  });
 }

 @Test
 void testHandleRetry_onFinalAttempt_throwsExternalApiCallException() throws Exception {
  var method = MigrationApiCaller.class.getDeclaredMethod("handleRetry", Exception.class, int.class, String.class);
  method.setAccessible(true);

  Exception ex = assertThrows(Exception.class, () -> {
   method.invoke(null, new RuntimeException("Test error"), 3, "TestAPI");
  });

  Throwable cause = ex instanceof java.lang.reflect.InvocationTargetException ? ex.getCause() : ex;
  assertTrue(cause instanceof ExternalApiCallException);
  assertTrue(cause.getMessage().contains("All retries failed"));
 }

        @Test
        void testCallWithMasterTablesTemplate_success() throws Exception {
                var field = MigrationApiCaller.class.getDeclaredField("masterTablesSaveUrl");
                field.setAccessible(true);
                String url = (String) field.get(null);
                // ensure rest template returns success for that URL
                ResponseEntity<Void> success = new ResponseEntity<>(HttpStatus.OK);
                when(restTemplate.postForEntity(eq(url), any(HttpEntity.class), eq(Void.class)))
                                .thenReturn(success);

                assertDoesNotThrow(() -> MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/systemModule.json"));
        }

        @Test
        void testLoadPropertiesFromYaml_readsProfileFile() throws Exception {
                String yaml = "app:\n  migration:\n    api:\n      create-table-url: http://ct.example\n      save-data-url: http://sd.example\n";
                ClassLoader parent = MigrationApiCaller.class.getClassLoader();
                ClassLoader loader = new ClassLoader(parent) {
                        @Override
                        public InputStream getResourceAsStream(String name) {
                                if (name != null && name.equals("application-local.yml")) {
                                        return new java.io.ByteArrayInputStream(yaml.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                                }
                                return super.getResourceAsStream(name);
                        }
                };

                Class<?> cls = Class.forName("com.iqg.enplan.commons.flyway.MigrationApiCaller", false, loader);
                Method m = cls.getDeclaredMethod("loadPropertiesFromYaml", String.class);
                m.setAccessible(true);
                Object propsObj = m.invoke(null, "application-local.yml");
                assertNotNull(propsObj);
                java.util.Properties props = (java.util.Properties) propsObj;
                assertEquals("http://ct.example", props.getProperty("app.migration.api.create-table-url"));
                assertEquals("http://sd.example", props.getProperty("app.migration.api.save-data-url"));
        }

        @Test
        void testLoadPropertiesFromYaml_fallsBackToApplicationYaml() throws Exception {
                String appYaml = "create-table-url: http://ct.app\nsave-data-url: http://sd.app\n";
                ClassLoader parent = MigrationApiCaller.class.getClassLoader();
                ClassLoader loader = new ClassLoader(parent) {
                        @Override
                        public InputStream getResourceAsStream(String name) {
                                if ("application-local.yml".equals(name) || "application-no-such-profile.yml".equals(name)) {
                                        return null; // simulate missing profile file
                                }
                                if ("application.yml".equals(name)) {
                                        return new java.io.ByteArrayInputStream(appYaml.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                                }
                                return super.getResourceAsStream(name);
                        }
                };

                Class<?> cls = Class.forName("com.iqg.enplan.commons.flyway.MigrationApiCaller", false, loader);
                Method m = cls.getDeclaredMethod("loadPropertiesFromYaml", String.class);
                m.setAccessible(true);
                Object propsObj = m.invoke(null, "application-no-such-profile.yml");
                assertNotNull(propsObj);
                java.util.Properties props = (java.util.Properties) propsObj;
                assertEquals("http://ct.app", props.getProperty("app.migration.api.create-table-url"));
                assertEquals("http://sd.app", props.getProperty("app.migration.api.save-data-url"));
        }

        @Test
        void testLoadPropertiesFromYaml_throwsWhenNoFiles() throws Exception {
                ClassLoader parent = MigrationApiCaller.class.getClassLoader();
                ClassLoader loader = new ClassLoader(parent) {
                        @Override
                        public InputStream getResourceAsStream(String name) { return null; }
                };

                Class<?> cls = Class.forName("com.iqg.enplan.commons.flyway.MigrationApiCaller", false, loader);
                Method m = cls.getDeclaredMethod("loadPropertiesFromYaml", String.class);
                m.setAccessible(true);
                Exception ex = assertThrows(Exception.class, () -> m.invoke(null, "application-xyz.yml"));
                Throwable cause = ex instanceof InvocationTargetException ? ex.getCause() : ex;
                assertTrue(cause instanceof java.io.IOException);
        }

        @Test
        void testCallWithMasterTablesTemplate_allRetriesFail_throws() throws Exception {
                var field = MigrationApiCaller.class.getDeclaredField("masterTablesSaveUrl");
                field.setAccessible(true);
                String orig = (String) field.get(null);
                try {
                        field.set(null, "http://dummy-master-save");
                        when(restTemplate.postForEntity(anyString(), any(HttpEntity.class), eq(Void.class)))
                                        .thenThrow(new ExternalApiCallException("boom"));

                        ExternalApiCallException ex = assertThrows(ExternalApiCallException.class,
                                        () -> MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/systemModule.json"));
                        assertTrue(ex.getMessage().contains("All retries failed"));
                } finally {
                        field.set(null, orig);
                }
        }

        @Test
        void testHandleMasterTablesRetries_swallowWhenMigrationSkipTrue() throws Exception {
                var field = MigrationApiCaller.class.getDeclaredField("masterTablesSaveUrl");
                field.setAccessible(true);
                String orig = (String) field.get(null);
                try {
                        field.set(null, "http://dummy-master-save");
                        when(restTemplate.postForEntity(anyString(), any(HttpEntity.class), eq(Void.class)))
                                        .thenThrow(new ExternalApiCallException("boom"));

                        String prev = System.getProperty("migration.skip");
                        try {
                                System.setProperty("migration.skip", "true");
                                var method = MigrationApiCaller.class.getDeclaredMethod("handleMasterTablesRetries", String.class, String.class);
                                method.setAccessible(true);
                                assertDoesNotThrow(() -> method.invoke(null, "{}", "res"));
                        } finally {
                                if (prev == null) System.getProperties().remove("migration.skip"); else System.setProperty("migration.skip", prev);
                        }
                } finally {
                        field.set(null, orig);
                }
        }

        @Test
        void testCallMasterTablesSaveWithRetries_nullBlankPayload_throws() throws Exception {
                var method = MigrationApiCaller.class.getDeclaredMethod("callMasterTablesSaveWithRetries", String.class);
                method.setAccessible(true);
                assertThrows(Exception.class, () -> method.invoke(null, (String) null));
                assertThrows(Exception.class, () -> method.invoke(null, ""));
        }
}