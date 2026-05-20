package com.iqg.enplan.settings.configuration.service;

import org.junit.jupiter.api.Test;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;

class TotpRfc6238Test {

    // Helper to generate TOTP according to RFC 6238
    private String generateTotp(byte[] key, long timestamp, int digits, int period, String hmacAlg) throws Exception {
        long counter = timestamp / period;
        byte[] counterBytes = ByteBuffer.allocate(8).putLong(counter).array();

        Mac mac = Mac.getInstance(hmacAlg);
        SecretKeySpec keySpec = new SecretKeySpec(key, hmacAlg);
        mac.init(keySpec);
        byte[] hmac = mac.doFinal(counterBytes);

        int offset = hmac[hmac.length - 1] & 0x0F;
        int binary = ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16)
                | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);

        int otp = binary % (int) Math.pow(10, digits);
        return String.format("%0" + digits + "d", otp);
    }

    @Test
    void rfc6238_vectors_sha1_sha256_sha512() throws Exception {
        // Secrets from RFC 6238 (ASCII '1234567890...' strings)
        byte[] keySha1 = "12345678901234567890".getBytes(StandardCharsets.US_ASCII);
        byte[] keySha256 = "12345678901234567890123456789012".getBytes(StandardCharsets.US_ASCII);
        byte[] keySha512 = "1234567890123456789012345678901234567890123456789012345678901234".getBytes(StandardCharsets.US_ASCII);

        int digits = 8;
        int period = 30;

        long[] testTimes = new long[]{59L, 1111111109L, 1111111111L, 1234567890L, 2000000000L, 20000000000L};

        String[] expectedSha1 = new String[]{"94287082","07081804","14050471","89005924","69279037","65353130"};
        String[] expectedSha256 = new String[]{"46119246","68084774","67062674","91819424","90698825","77737706"};
        String[] expectedSha512 = new String[]{"90693936","25091201","99943326","93441116","38618901","47863826"};

        for (int i = 0; i < testTimes.length; i++) {
            long t = testTimes[i];
            String got1 = generateTotp(keySha1, t, digits, period, "HmacSHA1");
            String got256 = generateTotp(keySha256, t, digits, period, "HmacSHA256");
            String got512 = generateTotp(keySha512, t, digits, period, "HmacSHA512");

            assertEquals(expectedSha1[i], got1, "SHA1 vector mismatch at index " + i);
            assertEquals(expectedSha256[i], got256, "SHA256 vector mismatch at index " + i);
            assertEquals(expectedSha512[i], got512, "SHA512 vector mismatch at index " + i);
        }
    }
}
