package com.iqg.enplan.settings.configuration.service;

import com.eatthepath.otp.TimeBasedOneTimePasswordGenerator;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.DecodeHintType;
import com.google.zxing.EncodeHintType;
import com.google.zxing.MultiFormatReader;
import com.google.zxing.ReaderException;
import com.google.zxing.Result;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.BufferedImageLuminanceSource;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import com.iqg.enplan.settings.configuration.dto.TotpSetupResponse;
import com.iqg.enplan.settings.configuration.dto.TotpValidateResponse;
import com.iqg.enplan.settings.configuration.model.TotpSecret;
import com.iqg.enplan.settings.configuration.repository.TotpSecretRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.codec.binary.Base32;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class TotpService {

    private final TotpSecretRepository totpSecretRepository;

    @Value("${app.name:ENplan}")
    private String appName;

    @Value("${app.totp.issuer:ENplan}")
    private String issuer;

    private static final int TOTP_DIGITS = 6;
    private static final int TOTP_PERIOD = 30; // seconds
    private static final int SECRET_KEY_LENGTH = 20; // 160 bits
    private static final String SECRET_QUERY = "secret=";
    private static final String HMAC_ALGORITHM = "HmacSHA1";
    private static final String KEY_SUCCESS = "success";
    private static final String KEY_MESSAGE = "message";

    /**
     * Generates a TOTP secret for a user and creates a QR code URL
     * 
     * @param userId User ID
     * @param userEmail User email
     * @param baseUrl Base URL of the application (for generating QR code image URL)
     * @return TotpSetupResponse with secret and QR code URL
     */
    @Transactional
    public TotpSetupResponse setupTotp(String userId, String userEmail, String baseUrl) {
        try {
            // Generate a random 160-bit secret and Base32-encode it (RFC 6238)
            byte[] secretBytes = new byte[SECRET_KEY_LENGTH];
            java.security.SecureRandom rnd = new java.security.SecureRandom();
            rnd.nextBytes(secretBytes);
            Base32 base32 = new Base32(); // standard Base32 (RFC4648) encoder
            String secret = base32.encodeToString(secretBytes).replace("=", "").toUpperCase(java.util.Locale.ROOT);

            // Log secret details for debugging
            log.info("Generated new TOTP secret for user: {}, secret: {}, length: {}", userId, secret, secret.length());

            // Create or update TOTP secret in database
            TotpSecret totpSecret = totpSecretRepository.findByUserId(userId)
                    .orElse(new TotpSecret());
            
            totpSecret.setUserId(userId);
            totpSecret.setUserEmail(userEmail);
            totpSecret.setSecret(secret);
            totpSecret.setIsEnabled(true);
            
            totpSecretRepository.save(totpSecret);
            
            log.info("TOTP secret saved to database for user: {}, secret in DB: {}", userId, totpSecret.getSecret());

            // Generate QR code URL (otpauth:// format)
            String qrCodeUrl = generateQrCodeUrl(userId, userEmail, secret);

            // Log the exact otpauth URI used in the QR (starts with "otpauth://totp/")
            log.info("Exact otpauth URI for user {}: {}", userId, qrCodeUrl);
            
            // Verify secret in QR code URL matches the generated secret
                if (qrCodeUrl.contains(SECRET_QUERY)) {
                String secretInQr = qrCodeUrl.substring(qrCodeUrl.indexOf(SECRET_QUERY) + SECRET_QUERY.length());
                if (secretInQr.contains("&")) {
                    secretInQr = secretInQr.substring(0, secretInQr.indexOf("&"));
                }
                log.info("Secret in QR code URL for user {}: {}", userId, secretInQr);
                if (!secret.equals(secretInQr)) {
                    log.error("WARNING: Secret mismatch! Generated: {}, QR Code: {}", secret, secretInQr);
                }
            }
            
            // Generate QR code image URL (HTTP endpoint)
            String qrCodeImageUrl = baseUrl + "/api/2fa/authenticator/qrcode/" + 
                    URLEncoder.encode(userId, StandardCharsets.UTF_8);
            
            // Generate QR code as Base64 (optional)
            String qrCodeBase64 = generateQrCodeBase64(qrCodeUrl);

            log.info("TOTP secret generated successfully for user: {}. QR code URL contains secret: {}", 
                    userId, qrCodeUrl.contains(secret));

            return TotpSetupResponse.builder()
                    .success(true)
                    .message("TOTP secret generated successfully")
                    .secret(secret)
                    .qrCodeUrl(qrCodeUrl)
                    .qrCodeImageUrl(qrCodeImageUrl)
                    .qrCodeBase64(qrCodeBase64)
                    .build();

        } catch (Exception e) {
            log.error("Error setting up TOTP for user {}: {}", userId, e.getMessage(), e);
            return TotpSetupResponse.builder()
                    .success(false)
                    .message("Failed to setup TOTP: " + e.getMessage())
                    .build();
        }
    }

    /**
     * Helper to perform timing-safe comparison between provided code and candidate codes.
     */
    private boolean isTimingSafeMatch(String providedCode, String... candidates) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] providedBytes = md.digest(providedCode.getBytes(StandardCharsets.US_ASCII));

            for (String c : candidates) {
                byte[] candidate = md.digest(c.getBytes(StandardCharsets.US_ASCII));
                if (java.security.MessageDigest.isEqual(providedBytes, candidate)) {
                    return true;
                }
            }
        } catch (Exception ex) {
            log.warn("Error during timing-safe compare: {}", ex.getMessage());
        }
        return false;
    }

    /**
     * Gets the QR code image as byte array for a user
     * 
     * @param userId User ID
     * @return QR code image as byte array, or null if user not found
     */
    public byte[] getQrCodeImage(String userId) {
        try {
            Optional<TotpSecret> totpSecretOpt = totpSecretRepository.findByUserIdAndIsEnabledTrue(userId);
            
            if (totpSecretOpt.isEmpty()) {
                log.warn("No enabled TOTP secret found for user: {}. User needs to setup TOTP first.", userId);
                return null;
            }

            TotpSecret totpSecret = totpSecretOpt.get();
            String secret = totpSecret.getSecret();
            String userEmail = totpSecret.getUserEmail();

            log.info("Generating QR code image for user: {}, using secret from DB: {}", userId, secret);

            // Generate QR code URL
            String qrCodeUrl = generateQrCodeUrl(userId, userEmail, secret);
            
            log.info("QR code URL generated for user: {}, contains secret: {}", userId, 
                    qrCodeUrl.contains(secret));
            
            // Generate QR code image
            return generateQrCodeImageBytes(qrCodeUrl);

        } catch (Exception e) {
            log.error("Error generating QR code image for user {}: {}", userId, e.getMessage(), e);
            return null;
        }
    }

    /**
     * Validates a TOTP code for a user
     * 
     * @param userId User ID
     * @param totpCode TOTP code to validate
     * @return TotpValidateResponse indicating if the code is valid
     */
    @Transactional
    public TotpValidateResponse validateTotp(String userId, String totpCode) {
        try {
            // Get TOTP secret from database (must be enabled)
            Optional<TotpSecret> totpSecretOpt = totpSecretRepository.findByUserIdAndIsEnabledTrue(userId);
            
            if (totpSecretOpt.isEmpty()) {
                // Check if secret exists but is disabled
                Optional<TotpSecret> disabledSecretOpt = totpSecretRepository.findByUserId(userId);
                boolean secretDisabled = disabledSecretOpt.isPresent() && Boolean.FALSE.equals(disabledSecretOpt.get().getIsEnabled());
                if (secretDisabled) {
                    log.warn("TOTP secret exists but is disabled for user: {}", userId);
                    return TotpValidateResponse.builder()
                            .success(false)
                            .message("TOTP is disabled for this user. Please setup TOTP again.")
                            .build();
                }

                log.warn("No TOTP secret found for user: {}. User needs to setup TOTP first.", userId);
                return TotpValidateResponse.builder()
                        .success(false)
                        .message("TOTP not configured for this user. Please setup TOTP first.")
                        .build();
            }

            TotpSecret totpSecret = totpSecretOpt.get();
            String secretBase32 = totpSecret.getSecret();

            log.info("Validating TOTP for user: {}, secret from DB: {}, code provided: {}", 
                    userId, secretBase32, totpCode);

            // Delegate the detailed validation flow to a helper to reduce nesting
            return performTotpValidation(secretBase32, totpCode, userId);

        } catch (Exception e) {
            log.error("Error validating TOTP for user {}: {}", userId, e.getMessage(), e);
            return TotpValidateResponse.builder()
                    .success(false)
                    .message("Error validating TOTP code: " + e.getMessage())
                    .build();
        }
    }

    /**
     * Generates a QR code URL in otpauth:// format
     * Format: otpauth://totp/{issuer}:{label}?secret={secret}&issuer={issuer}&digits={digits}&period={period}
     */
    private String generateQrCodeUrl(String userId, String userEmail, String secret) {
        try {
                // Use userEmail as label, fall back to userId when null
                String labelRaw = userEmail != null ? userEmail : userId;
                String label = URLEncoder.encode(labelRaw, StandardCharsets.UTF_8);
                // Issuer should be URL encoded; fall back to appName or ENplan when @Value not injected
                String issuerRaw;
                if (issuer != null && !issuer.isBlank()) {
                    issuerRaw = issuer;
                } else if (appName != null && !appName.isBlank()) {
                    issuerRaw = appName;
                } else {
                    issuerRaw = "ENplan";
                }
                String encodedIssuer = URLEncoder.encode(issuerRaw, StandardCharsets.UTF_8);

                // Build the QR code URL according to TOTP standard (RFC 6238 + otpauth URI format)
                // Secret is Base32 encoded and should NOT be URL encoded
                // Label MUST be issuer:account (URL-encoded parts)
                // Include algorithm=SHA1, digits=6, period=30
                String labelPart = encodedIssuer + ":" + label;
                String qrCodeUrl = String.format("otpauth://totp/%s?secret=%s&issuer=%s&algorithm=SHA1&digits=%d&period=%d",
                    labelPart, secret, encodedIssuer, TOTP_DIGITS, TOTP_PERIOD);
            
            log.info("Generated QR code URL for user: {}", userId);
            log.info("QR code URL format: otpauth://totp/{issuer}:{label}?secret={secret}&issuer={issuer}&digits={digits}&period={period}");
            log.info("QR code URL details - Issuer: {}, Label: {}, Secret: {}", encodedIssuer, label, secret);
            
            // Verify secret is in the URL correctly
            if (!qrCodeUrl.contains(SECRET_QUERY + secret)) {
                log.error("CRITICAL: Secret not found correctly in QR code URL! URL: {}, Secret: {}", qrCodeUrl, secret);
            } else {
                log.info("Secret verified in QR code URL");
            }
            
            return qrCodeUrl;
        } catch (Exception e) {
            log.error("Error generating QR code URL: {}", e.getMessage(), e);
            throw new com.iqg.enplan.settings.configuration.exception.TotpException("Failed to generate QR code URL", e);
        }
    }

    /**
     * Generates a QR code image as Base64 string
     */
    private String generateQrCodeBase64(String qrCodeUrl) {
        try {
            byte[] imageBytes = generateQrCodeImageBytes(qrCodeUrl);
            if (imageBytes == null) {
                return null;
            }
            return java.util.Base64.getEncoder().encodeToString(imageBytes);
        } catch (Exception e) {
            log.error("Error generating QR code base64: {}", e.getMessage(), e);
            return null; // Return null if QR code generation fails (not critical)
        }
    }

    /**
     * Generates a QR code image as byte array
     */
    private byte[] generateQrCodeImageBytes(String qrCodeUrl) {
        try {
            log.info("Generating QR code image from URL: {}", qrCodeUrl);
            
            int width = 300;
            int height = 300;

            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.L);
            hints.put(EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name());
            hints.put(EncodeHintType.MARGIN, 1);

            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            BitMatrix bitMatrix = qrCodeWriter.encode(qrCodeUrl, BarcodeFormat.QR_CODE, width, height, hints);

            BufferedImage qrImage = MatrixToImageWriter.toBufferedImage(bitMatrix);
            
            // Verify the QR code can be decoded correctly
            // Verify QR code decoding in a helper (non-fatal)
            verifyQrCodeDecodedMatches(qrCodeUrl, qrImage);
            
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(qrImage, "PNG", baos);
            
            byte[] imageBytes = baos.toByteArray();
            log.info("QR code image generated successfully, size: {} bytes", imageBytes.length);
            
            return imageBytes;
        } catch (WriterException | IOException e) {
            log.error("Error generating QR code image bytes: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Decodes a QR code image to verify its contents
     */
    String decodeQrCodeImage(BufferedImage qrImage) throws ReaderException {
        BinaryBitmap binaryBitmap = new BinaryBitmap(new HybridBinarizer(
                new BufferedImageLuminanceSource(qrImage)));
        
        Map<DecodeHintType, Object> hints = new HashMap<>();
        hints.put(DecodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name());
        
        MultiFormatReader reader = new MultiFormatReader();
        Result result = reader.decode(binaryBitmap, hints);
        return result.getText();
    }

    /**
     * Extracts the secret from an otpauth:// URL
     */
    String extractSecretFromUrl(String url) {
        if (url == null || !url.contains(SECRET_QUERY)) {
            return null;
        }
        int secretStart = url.indexOf(SECRET_QUERY) + SECRET_QUERY.length();
        int secretEnd = url.indexOf("&", secretStart);
        if (secretEnd == -1) {
            secretEnd = url.length();
        }
        return url.substring(secretStart, secretEnd);
    }

    /**
     * Verify QR code decoded contents match the original URL. Non-fatal helper used during QR generation.
     */
    private void verifyQrCodeDecodedMatches(String originalUrl, BufferedImage qrImage) {
        try {
            String decodedUrl = decodeQrCodeImage(qrImage);
            log.info("QR code verification - Original URL: {}", originalUrl);
            log.info("QR code verification - Decoded URL: {}", decodedUrl);

            if (!originalUrl.equals(decodedUrl)) {
                log.error("CRITICAL: QR code mismatch! Original: {}, Decoded: {}", originalUrl, decodedUrl);

                // Extract secrets for comparison
                String originalSecret = extractSecretFromUrl(originalUrl);
                String decodedSecret = extractSecretFromUrl(decodedUrl);
                log.error("Secret comparison - Original: {}, Decoded: {}, Match: {}",
                        originalSecret, decodedSecret, originalSecret != null && originalSecret.equals(decodedSecret));
            } else {
                log.info("QR code verified successfully - URL matches");
            }
        } catch (Exception e) {
            log.warn("Could not verify QR code decoding: {}", e.getMessage());
        }
    }

    /**
     * Formats a numeric TOTP code as a zero-padded string with the correct number of digits.
     */
    private String formatCode(int code) {
        return String.format("%0" + TOTP_DIGITS + "d", code);
    }

    /**
     * Checks if TOTP is enabled for a user
     */
    public boolean isTotpEnabled(String userId) {
        return totpSecretRepository.findByUserIdAndIsEnabledTrue(userId).isPresent();
    }

    /**
     * Disables TOTP for a user
     */
    @Transactional
    public void disableTotp(String userId) {
        Optional<TotpSecret> totpSecretOpt = totpSecretRepository.findByUserId(userId);
        if (totpSecretOpt.isPresent()) {
            TotpSecret totpSecret = totpSecretOpt.get();
            totpSecret.setIsEnabled(false);
            totpSecretRepository.save(totpSecret);
            log.info("TOTP disabled for user: {}", userId);
        }
    }

    /**
     * Gets the current expected TOTP code for a user (for verification/debugging)
     * 
     * @param userId User ID
     * @return Current expected TOTP code, or null if user not found
     */
    public String getCurrentExpectedCode(String userId) {
        try {
            Optional<TotpSecret> totpSecretOpt = totpSecretRepository.findByUserIdAndIsEnabledTrue(userId);
            
            if (totpSecretOpt.isEmpty()) {
                return null;
            }

            TotpSecret totpSecret = totpSecretOpt.get();
            String secretBase32 = totpSecret.getSecret();

            Base32 base32 = new Base32();
            byte[] keyBytes = base32.decode(secretBase32);
            if (keyBytes == null || keyBytes.length == 0) {
                return null;
            }

            SecretKey key = new SecretKeySpec(keyBytes, HMAC_ALGORITHM);
                TimeBasedOneTimePasswordGenerator generator =
                    new TimeBasedOneTimePasswordGenerator(
                        Duration.ofSeconds(TOTP_PERIOD),
                        TOTP_DIGITS);

            Instant now = Instant.now();
            return formatCode(generator.generateOneTimePassword(key, now));
        } catch (Exception e) {
            log.error("Error getting current expected code for user {}: {}", userId, e.getMessage(), e);
            return null;
        }
    }

    /**
     * Gets complete TOTP verification information including secret and expected codes
     * 
     * @param userId User ID
     * @return Map with verification info including secret and expected codes
     */
    public Map<String, Object> getTotpVerificationInfo(String userId) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            Optional<TotpSecret> totpSecretOpt = totpSecretRepository.findByUserIdAndIsEnabledTrue(userId);
            
            if (totpSecretOpt.isEmpty()) {
                result.put(KEY_SUCCESS, false);
                result.put(KEY_MESSAGE, "TOTP not configured for this user");
                return result;
            }

            TotpSecret totpSecret = totpSecretOpt.get();
            String secretBase32 = totpSecret.getSecret();

            byte[] keyBytes = decodeBase32Secret(secretBase32);
            if (keyBytes == null || keyBytes.length == 0) {
                result.put(KEY_SUCCESS, false);
                result.put(KEY_MESSAGE, "Failed to decode TOTP secret");
                return result;
            }

            SecretKey key = new SecretKeySpec(keyBytes, HMAC_ALGORITHM);
                TimeBasedOneTimePasswordGenerator generator =
                    new TimeBasedOneTimePasswordGenerator(
                        Duration.ofSeconds(TOTP_PERIOD),
                        TOTP_DIGITS);

            Instant now = Instant.now();

            String currentCode = formatCode(generator.generateOneTimePassword(key, now));
            String previousCode = formatCode(generator.generateOneTimePassword(key, now.minusSeconds(TOTP_PERIOD)));
            String previous2Code = formatCode(generator.generateOneTimePassword(key, now.minusSeconds(2L * TOTP_PERIOD)));
            String nextCode = formatCode(generator.generateOneTimePassword(key, now.plusSeconds(TOTP_PERIOD)));
            String next2Code = formatCode(generator.generateOneTimePassword(key, now.plusSeconds(2L * TOTP_PERIOD)));
            
            result.put(KEY_SUCCESS, true);
            result.put("userId", userId);
            result.put("secret", secretBase32);
            result.put("expectedCode", currentCode);
            result.put("expectedCodes", Map.of(
                "current", currentCode,
                "previous", previousCode,
                "previous2", previous2Code,
                "next", nextCode,
                "next2", next2Code
            ));
            result.put(KEY_MESSAGE, "Current expected TOTP code (for verification only - codes change every 30 seconds)");
            result.put("serverTime", Instant.now().toString());
            result.put("instructions", "Compare the code from your authenticator app with the 'expectedCode'. If they don't match, your app is using a different secret.");
            result.put("manualEntryInstructions", Map.of(
                "secret", secretBase32,
                "accountName", userId,
                "type", "Time-based (TOTP)",
                "digits", "6",
                "period", "30 seconds",
                "algorithm", "SHA1",
                "note", "Enter the secret exactly as shown, no spaces. Some apps may require you to scan the QR code instead of manual entry."
            ));
            
            return result;
        } catch (Exception e) {
            log.error("Error getting TOTP verification info for user {}: {}", userId, e.getMessage(), e);
            result.put(KEY_SUCCESS, false);
            result.put(KEY_MESSAGE, "Error: " + e.getMessage());
            return result;
        }
    }

    private TotpValidateResponse performTotpValidation(String secretBase32, String totpCode, String userId) {
        try {
            // Decode Base32 secret (standard RFC4648 alphabet)
            byte[] keyBytes = decodeBase32Secret(secretBase32);
            if (keyBytes == null || keyBytes.length == 0) {
                log.error("Failed to decode Base32 secret for user: {}", userId);
                return TotpValidateResponse.builder()
                        .success(false)
                        .message("Invalid TOTP secret configuration. Please setup TOTP again.")
                        .build();
            }

            SecretKey key = new SecretKeySpec(keyBytes, HMAC_ALGORITHM);

            // Standard RFC 6238 TOTP: SHA1, 6 digits, 30-second step
            TimeBasedOneTimePasswordGenerator generator =
                new TimeBasedOneTimePasswordGenerator(
                    Duration.ofSeconds(TOTP_PERIOD),
                    TOTP_DIGITS);

            Instant now = Instant.now();
            long epochSeconds = now.getEpochSecond();
            long timeStep = epochSeconds / TOTP_PERIOD;
            log.info("TOTP validation time info - epochSeconds: {}, timeStep(/{}) : {}", epochSeconds, TOTP_PERIOD, timeStep);

            // Generate codes for a window: previous2, previous, current, next, next2
            String currentCode = formatCode(generator.generateOneTimePassword(key, now));
            String previousCode = formatCode(generator.generateOneTimePassword(key, now.minusSeconds(TOTP_PERIOD)));
            String previous2Code = formatCode(generator.generateOneTimePassword(key, now.minusSeconds(2L * TOTP_PERIOD)));
            String nextCode = formatCode(generator.generateOneTimePassword(key, now.plusSeconds(TOTP_PERIOD)));
            String next2Code = formatCode(generator.generateOneTimePassword(key, now.plusSeconds(2L * TOTP_PERIOD)));

            Instant genTime = Instant.now();
            log.info("TOTP validation attempt for user: {} at {}. Provided: {}. Generated codes at {} - Current: {}, Previous: {}, Previous2: {}, Next: {}, Next2: {}", 
                    userId, genTime.toString(), totpCode, now.toString(), currentCode, previousCode, previous2Code, nextCode, next2Code);

            // Use constant-time comparison to avoid timing attacks
            boolean isValid = isTimingSafeMatch(totpCode, currentCode, previousCode, previous2Code, nextCode, next2Code);

            if (isValid) {
                log.info("TOTP code validated successfully for user: {}", userId);
                return TotpValidateResponse.builder()
                        .success(true)
                        .message("TOTP code is valid")
                        .build();
            } else {
                log.warn("Invalid TOTP code provided for user: {}. Provided: {}, Expected codes - Current: {}, Previous: {}, Previous2: {}, Next: {}, Next2: {}", 
                        userId, totpCode, currentCode, previousCode, previous2Code, nextCode, next2Code);

                return TotpValidateResponse.builder()
                        .success(false)
                        .message("Invalid TOTP code. Please ensure your device time is synchronized and try again.")
                        .build();
            }
        } catch (GeneralSecurityException e) {
            log.error("Error generating TOTP for user {}: {}", userId, e.getMessage(), e);
            return TotpValidateResponse.builder()
                    .success(false)
                    .message("Error validating TOTP code: " + e.getMessage())
                    .build();
        }
    }

    private byte[] decodeBase32Secret(String secretBase32) {
        if (secretBase32 == null) return null;
        Base32 base32 = new Base32();
        try {
            return base32.decode(secretBase32);
        } catch (Exception e) {
            log.warn("Failed to decode Base32 secret: {}", e.getMessage());
            return null;
        }
    }
}

