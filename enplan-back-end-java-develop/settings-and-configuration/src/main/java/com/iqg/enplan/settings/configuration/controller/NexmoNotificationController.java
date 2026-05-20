package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.NexmoCredentialsDto;
import com.iqg.enplan.settings.configuration.dto.SendSmsRequest;
import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.service.NexmoSmsService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Controller for Nexmo (Vonage) Mobile Notification Management
 * Provides CRUD operations for Nexmo credentials and sending SMS notifications
 */
@Slf4j
@RestController
@RequestMapping("/api/notification/nexmo")
public class NexmoNotificationController {

    private static final String MSG_NEXMO_NOT_FOUND_WITH_ID = "Nexmo credentials not found with ID: ";
    private static final String MSG_CREDENTIAL_WITH_ID = "Credential with ID ";
    private static final String MSG_NOT_A_NEXMO_CREDENTIAL = " is not a Nexmo credential";

    private final SmsGatewayCredentialsRepository credentialsRepository;
    private final NexmoSmsService nexmoSmsService;

    public NexmoNotificationController(
            SmsGatewayCredentialsRepository credentialsRepository,
            NexmoSmsService nexmoSmsService) {
        this.credentialsRepository = credentialsRepository;
        this.nexmoSmsService = nexmoSmsService;
    }

    /**
     * Create or update Nexmo SMS credentials
     * POST /api/notification/nexmo/credentials
     */
    @PostMapping("/credentials")
    public ResponseEntity<Map<String, Object>> saveNexmoCredentials(
            @Valid @RequestBody NexmoCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Saving Nexmo SMS credentials to sms_gateway_credentials table. API Key: {}",
                    BaseControllerUtil.maskApiKey(dto.getApiKey()));

                java.util.Optional<SmsGatewayCredentials> existingOpt =
                    credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_NEXMO);

                java.util.Map<String, Object> helperResult = BaseControllerUtil.buildOrUpdateNexmoCredentials(dto, existingOpt);
                if (helperResult.containsKey(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY)) {
                    // validation failed
                    @SuppressWarnings("unchecked")
                    ResponseEntity<Map<String, Object>> err = (ResponseEntity<Map<String, Object>>) helperResult.get(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY);
                    return err;
                }

                SmsGatewayCredentials credentials = (SmsGatewayCredentials) helperResult.get("credentials");
                credentialsRepository.save(credentials);

                Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                    "Nexmo SMS credentials saved successfully to sms_gateway_credentials table");
                response.put("id", credentials.getId());
                response.put("table", "sms_gateway_credentials");
                return ResponseEntity.ok(response);
        }, "saving Nexmo SMS credentials");
    }

    /**
     * Get all Nexmo credentials (without sensitive data)
     * GET /api/notification/nexmo/credentials
     */
    @GetMapping("/credentials")
    public ResponseEntity<Map<String, Object>> getAllNexmoCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            List<SmsGatewayCredentials> credentialsList = credentialsRepository.findAll()
                    .stream()
                    .filter(c -> ControllerConstants.GATEWAY_NEXMO.equalsIgnoreCase(c.getGatewayName()))
                    .toList();

            List<Map<String, Object>> data = credentialsList.stream()
                    .map(BaseControllerUtil::mapSmsCredentialsToResponse)
                    .toList();

            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Nexmo credentials retrieved successfully", data));
        }, "retrieving Nexmo credentials");
    }

    /**
     * Get active Nexmo credentials (without sensitive data)
     * GET /api/notification/nexmo/credentials/active
     */
    @GetMapping("/credentials/active")
    public ResponseEntity<Map<String, Object>> getActiveNexmoCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt =
                    credentialsRepository.findByGatewayNameAndIsActiveTrue(ControllerConstants.GATEWAY_NEXMO);

            if (credentialsOpt.isPresent()) {
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                        "Active Nexmo credentials retrieved successfully",
                        BaseControllerUtil.mapSmsCredentialsToResponse(credentialsOpt.get())));
            }

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse("No active Nexmo credentials found"));
        }, "retrieving active Nexmo credentials");
    }

    /**
     * Get Nexmo credentials by ID (without sensitive data)
     * GET /api/notification/nexmo/credentials/{id}
     */
    @GetMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> getNexmoCredentialsById(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = credentialsRepository.findById(id);
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(BaseControllerUtil.buildNotFoundResponse(MSG_NEXMO_NOT_FOUND_WITH_ID + id));
            }

            SmsGatewayCredentials credentials = credentialsOpt.get();
            if (!ControllerConstants.GATEWAY_NEXMO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(BaseControllerUtil.buildNotFoundResponse(
                                MSG_CREDENTIAL_WITH_ID + id + MSG_NOT_A_NEXMO_CREDENTIAL));
            }

            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Nexmo credentials retrieved successfully",
                    BaseControllerUtil.mapSmsCredentialsToResponse(credentials)));
        }, "retrieving Nexmo credentials by id");
    }

    /**
     * Update Nexmo credentials
     * PUT /api/notification/nexmo/credentials/{id}
     */
    @PutMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> updateNexmoCredentials(
            @PathVariable Long id,
            @Valid @RequestBody NexmoCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = credentialsRepository.findById(id);
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(BaseControllerUtil.buildNotFoundResponse(MSG_NEXMO_NOT_FOUND_WITH_ID + id));
            }

            SmsGatewayCredentials credentials = credentialsOpt.get();
            if (!ControllerConstants.GATEWAY_NEXMO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(BaseControllerUtil.buildErrorResponse(
                                ControllerConstants.ERROR_VALIDATION,
                                MSG_CREDENTIAL_WITH_ID + id + MSG_NOT_A_NEXMO_CREDENTIAL));
            }

            java.util.Optional<SmsGatewayCredentials> existingOpt = java.util.Optional.of(credentials);
            java.util.Map<String, Object> helperResult = BaseControllerUtil.buildOrUpdateNexmoCredentials(dto, existingOpt);
            if (helperResult.containsKey(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY)) {
                @SuppressWarnings("unchecked")
                ResponseEntity<Map<String, Object>> err = (ResponseEntity<Map<String, Object>>) helperResult.get(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY);
                return err;
            }

            SmsGatewayCredentials updated = (SmsGatewayCredentials) helperResult.get("credentials");
            credentialsRepository.save(updated);

            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse("Nexmo credentials updated successfully"));
        }, "updating Nexmo credentials");
    }

    /**
     * Delete Nexmo credentials
     * DELETE /api/notification/nexmo/credentials/{id}
     */
    @DeleteMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> deleteNexmoCredentials(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = credentialsRepository.findById(id);
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(BaseControllerUtil.buildNotFoundResponse(MSG_NEXMO_NOT_FOUND_WITH_ID + id));
            }

            SmsGatewayCredentials credentials = credentialsOpt.get();
            if (!ControllerConstants.GATEWAY_NEXMO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(BaseControllerUtil.buildErrorResponse(
                                ControllerConstants.ERROR_VALIDATION,
                                MSG_CREDENTIAL_WITH_ID + id + MSG_NOT_A_NEXMO_CREDENTIAL));
            }

            credentialsRepository.delete(credentials);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse("Nexmo credentials deleted successfully"));
        }, "deleting Nexmo credentials");
    }

    /**
     * Validate Nexmo credentials
     * POST /api/notification/nexmo/validate
     */
    @PostMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateNexmoCredentials(@Valid @RequestBody NexmoCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            boolean isValid = nexmoSmsService.validateCredentials(dto.getApiKey(), dto.getApiSecret(), dto.getBrandName());
            return ResponseEntity.ok(BaseControllerUtil.buildValidationResponse(
                    isValid,
                    "Nexmo credentials are valid and connection successful",
                    "Nexmo credentials are invalid. Please check your API Key, API Secret, and Brand Name."));
        }, "validating Nexmo credentials");
    }

    /**
     * Send SMS notification via Nexmo
     * POST /api/notification/nexmo/send
     */
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendSmsNotification(@Valid @RequestBody SendSmsRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Sending Nexmo SMS notification. To: {}", request.getPhoneNumber());

            String messageId = nexmoSmsService.sendSms(request.getPhoneNumber(), request.getMessage());
            if (messageId == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(BaseControllerUtil.buildErrorResponse(
                                ControllerConstants.ERROR_CONFIG,
                                "Failed to send SMS via Nexmo. Please check credentials, brand name approval, verified numbers, and phone format."));
            }

            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse("SMS notification sent successfully");
            response.put("messageId", messageId);
            response.put(ControllerConstants.FIELD_PHONE_NUMBER, request.getPhoneNumber());
            return ResponseEntity.ok(response);
        }, "sending Nexmo SMS notification");
    }

    /**
     * Send test SMS notification via Nexmo
     * POST /api/notification/nexmo/send-test?phoneNumber=+123...
     */
    @PostMapping("/send-test")
    public ResponseEntity<Map<String, Object>> sendTestSms(@RequestParam String phoneNumber) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            String testMessage = "This is a test SMS notification from Enplan. Your Nexmo (Vonage) configuration is working correctly!";
            log.info("Sending test Nexmo SMS notification. To: {}", phoneNumber);

            String messageId = nexmoSmsService.sendSms(phoneNumber, testMessage);
            if (messageId == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(BaseControllerUtil.buildErrorResponse(
                                ControllerConstants.ERROR_CONFIG,
                                "Failed to send test SMS via Nexmo. Please check credentials and verified numbers."));
            }

            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse("Test SMS sent successfully to: " + phoneNumber);
            response.put("messageId", messageId);
            response.put(ControllerConstants.FIELD_PHONE_NUMBER, phoneNumber);
            return ResponseEntity.ok(response);
        }, "sending test Nexmo SMS notification");
    }
}


