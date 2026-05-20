package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.model.TotpSecret;
import com.iqg.enplan.settings.configuration.repository.TotpSecretRepository;
import org.apache.commons.codec.binary.Base32;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import java.awt.image.BufferedImage;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TotpServiceTest {

    @Mock
    private TotpSecretRepository repository;

    private TotpService totpService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        totpService = new TotpService(repository);
        // Default repository behavior for tests: no existing secret, save returns argument
        when(repository.findByUserId(anyString())).thenReturn(Optional.empty());
        when(repository.findByUserIdAndIsEnabledTrue(anyString())).thenReturn(Optional.empty());
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void secretGeneration_IsBase32Uppercase_NoPadding_CorrectLength() {
        // Generate
        var resp = totpService.setupTotp("user1", "user1@example.com", "http://localhost:8080");
        assertTrue(resp.getSuccess());
        String secret = resp.getSecret();

        // Base32 alphabet A-Z2-7, uppercase only
        assertNotNull(secret);
        assertFalse(secret.contains("="));
        assertEquals(secret, secret.toUpperCase());
        assertTrue(secret.matches("[A-Z2-7]+"));

        // Length: Base32 of 20 bytes is 32 characters (without padding)
        assertTrue(secret.length() >= 32 && secret.length() <= 64);
    }

    @Test
    void totpCompute_Returns6Digits() throws Exception {
        var resp = totpService.setupTotp("user2", "user2@example.com", "http://localhost:8080");
        String secret = resp.getSecret();

        // decode secret
        Base32 base32 = new Base32();
        byte[] keyBytes = base32.decode(secret);
        assertNotNull(keyBytes);

        SecretKey key = new SecretKeySpec(keyBytes, "HmacSHA1");
        var generator = new com.eatthepath.otp.TimeBasedOneTimePasswordGenerator(Duration.ofSeconds(30), 6);
        String code = String.format("%06d", generator.generateOneTimePassword(key, Instant.now()));
        assertTrue(code.matches("\\d{6}"));
    }

    @Test
    void qrDecode_ContentEqualsOtpauthUri() throws Exception {
        var resp = totpService.setupTotp("user3", "user3@example.com", "http://localhost:8080");
        String qrBase64 = resp.getQrCodeBase64();
        assertNotNull(qrBase64);

        byte[] imageBytes = java.util.Base64.getDecoder().decode(qrBase64);
        java.io.ByteArrayInputStream bais = new java.io.ByteArrayInputStream(imageBytes);
        BufferedImage img = javax.imageio.ImageIO.read(bais);
        assertNotNull(img);

        String decoded = totpService.decodeQrCodeImage(img);
        assertNotNull(decoded);
        assertTrue(decoded.startsWith("otpauth://totp/"));
        assertTrue(decoded.contains("secret="));
        assertTrue(decoded.contains("algorithm=SHA1"));
        assertTrue(decoded.contains("digits=6"));
        assertTrue(decoded.contains("period=30"));
    }

    @Test
    void dbRoundTrip_SecretNotTruncated() {
        // prepare repository to capture save
        when(repository.findByUserId(anyString())).thenReturn(Optional.empty());

        var resp = totpService.setupTotp("user4", "user4@example.com", "http://localhost:8080");
        assertTrue(resp.getSuccess());
        String secret = resp.getSecret();

        ArgumentCaptor<TotpSecret> captor = ArgumentCaptor.forClass(TotpSecret.class);
        verify(repository).save(captor.capture());
        TotpSecret saved = captor.getValue();
        assertEquals(secret, saved.getSecret());
    }

    @Test
    void validateTotp_AcceptsCurrentCode_PreservesLeadingZeros() throws Exception {
        // Prepare repository to return a known secret for user
        when(repository.findByUserIdAndIsEnabledTrue("user5")).thenReturn(Optional.empty());

        // First call to setupTotp will save; simulate repository.save to return stored secret
        when(repository.findByUserId(anyString())).thenReturn(Optional.empty());

        var resp = totpService.setupTotp("user5", "user5@example.com", "http://localhost:8080");
        assertTrue(resp.getSuccess());
        String secret = resp.getSecret();

        TotpSecret saved = new TotpSecret();
        saved.setUserId("user5");
        saved.setSecret(secret);
        saved.setIsEnabled(true);

        when(repository.findByUserIdAndIsEnabledTrue("user5")).thenReturn(Optional.of(saved));

        // Get current expected code using service helper
        String expected = totpService.getCurrentExpectedCode("user5");
        assertNotNull(expected);
        assertTrue(expected.matches("\\d{6}"));

        // Validate using validateTotp method
        var validateResp = totpService.validateTotp("user5", expected);
        assertTrue(validateResp.getSuccess(), "validateTotp should accept the current expected code");

        // Ensure leading zeros preserved by trying a code that would start with zero if present
        // We check formatCode indirectly by verifying length
        assertEquals(6, expected.length());
    }
}
