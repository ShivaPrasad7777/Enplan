package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.SendSmsRequest;
import com.iqg.enplan.settings.configuration.dto.SendWhatsAppRequest;
import com.iqg.enplan.settings.configuration.dto.TwilioCredentialsDto;
import com.iqg.enplan.settings.configuration.dto.WhatsAppCredentialsDto;
import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.model.WhatsAppGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.repository.WhatsAppGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.service.TwilioSmsService;
import com.iqg.enplan.settings.configuration.service.TwilioWhatsAppService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Controller for Twilio Mobile Notification Management
 * Provides CRUD operations for Twilio credentials and sending SMS notifications
 */
@Slf4j
@RestController
@RequestMapping("/api/notification/twilio")
public class TwilioNotificationController {

    private final SmsGatewayCredentialsRepository credentialsRepository;
    private final WhatsAppGatewayCredentialsRepository whatsAppCredentialsRepository;
    private final TwilioSmsService twilioSmsService;
    private final TwilioWhatsAppService twilioWhatsAppService;

    public TwilioNotificationController(
            SmsGatewayCredentialsRepository credentialsRepository,
            WhatsAppGatewayCredentialsRepository whatsAppCredentialsRepository,
            TwilioSmsService twilioSmsService,
            TwilioWhatsAppService twilioWhatsAppService) {
        this.credentialsRepository = credentialsRepository;
        this.whatsAppCredentialsRepository = whatsAppCredentialsRepository;
        this.twilioSmsService = twilioSmsService;
        this.twilioWhatsAppService = twilioWhatsAppService;
    }

    /**
     * Create or update Twilio SMS credentials
     * POST /api/notification/twilio/credentials
     * 
     * IMPORTANT: This endpoint saves to sms_gateway_credentials table (for SMS only)
     * For WhatsApp credentials, use: POST /api/notification/twilio/whatsapp/credentials
     */
    @PostMapping("/credentials")
    public ResponseEntity<Map<String, Object>> saveTwilioCredentials(
            @Valid @RequestBody TwilioCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Saving Twilio SMS credentials to sms_gateway_credentials table. Account SID: {}...", 
                BaseControllerUtil.maskAccountSid(dto.getAccountSid()));
            
            SmsGatewayCredentials credentials = saveOrUpdateSmsCredentials(dto);
            credentialsRepository.save(credentials);
            
            log.info("Twilio SMS credentials saved successfully to sms_gateway_credentials table. ID: {}", credentials.getId());
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "Twilio SMS credentials saved successfully to sms_gateway_credentials table");
            response.put("id", credentials.getId());
            response.put("table", "sms_gateway_credentials");
            return ResponseEntity.ok(response);
        }, "saving Twilio SMS credentials");
    }
    
    private SmsGatewayCredentials saveOrUpdateSmsCredentials(TwilioCredentialsDto dto) {
        Optional<SmsGatewayCredentials> existingOpt = 
            credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_TWILIO);
        
        SmsGatewayCredentials credentials;
        if (existingOpt.isPresent()) {
            credentials = existingOpt.get();
            updateSmsCredentials(credentials, dto);
        } else {
            credentials = createNewSmsCredentials(dto);
        }
        return credentials;
    }
    
    private void updateSmsCredentials(SmsGatewayCredentials credentials, TwilioCredentialsDto dto) {
        credentials.setAccountSid(BaseControllerUtil.trimIfNotNull(dto.getAccountSid()));
        credentials.setAuthToken(BaseControllerUtil.trimIfNotNull(dto.getAuthToken()));
        credentials.setPhoneNumber(BaseControllerUtil.trimIfNotNull(dto.getPhoneNumber()));
        credentials.setUpdatedAt(LocalDateTime.now());
        credentials.setIsActive(true);
    }
    
    private SmsGatewayCredentials createNewSmsCredentials(TwilioCredentialsDto dto) {
        SmsGatewayCredentials credentials = new SmsGatewayCredentials();
        credentials.setGatewayName(ControllerConstants.GATEWAY_TWILIO);
        credentials.setAccountSid(BaseControllerUtil.trimIfNotNull(dto.getAccountSid()));
        credentials.setAuthToken(BaseControllerUtil.trimIfNotNull(dto.getAuthToken()));
        credentials.setPhoneNumber(BaseControllerUtil.trimIfNotNull(dto.getPhoneNumber()));
        credentials.setIsActive(true);
        return credentials;
    }

    /**
     * Get all Twilio credentials (without sensitive data)
     * GET /api/notification/twilio/credentials
     */
    @GetMapping("/credentials")
    public ResponseEntity<Map<String, Object>> getAllTwilioCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            List<SmsGatewayCredentials> credentialsList = credentialsRepository.findAll()
                .stream()
                .filter(c -> ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(c.getGatewayName()))
                .toList();
            
            List<Map<String, Object>> configList = credentialsList.stream()
                .map(BaseControllerUtil::mapSmsCredentialsToResponse)
                .toList();
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Twilio credentials retrieved successfully", configList));
        }, "retrieving Twilio credentials");
    }

    /**
     * Get active Twilio credentials (without sensitive data)
     * GET /api/notification/twilio/credentials/active
     */
    @GetMapping("/credentials/active")
    public ResponseEntity<Map<String, Object>> getActiveTwilioCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(ControllerConstants.GATEWAY_TWILIO);
            
            if (credentialsOpt.isPresent()) {
                Map<String, Object> data = BaseControllerUtil.mapSmsCredentialsToResponse(credentialsOpt.get());
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Active Twilio credentials retrieved successfully", data));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse("No active Twilio credentials found"));
            }
        }, "retrieving active Twilio credentials");
    }

    /**
     * Get Twilio credentials by ID (without sensitive data)
     * GET /api/notification/twilio/credentials/{id}
     */
    @GetMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> getTwilioCredentialsById(
            @PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = credentialsRepository.findById(id);
            
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        ControllerConstants.MSG_TWILIO_CREDENTIALS_NOT_FOUND + id));
            }
            
                SmsGatewayCredentials credentials = credentialsOpt.get();
                
                // Verify it's a Twilio credential
                if (!ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "Credential with ID " + id + ControllerConstants.SUFFIX_NOT_TWILIO_CREDENTIAL));
            }
            
            Map<String, Object> data = BaseControllerUtil.mapSmsCredentialsToResponse(credentials);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Twilio credentials retrieved successfully", data));
        }, "retrieving Twilio credentials");
    }

    /**
     * Update Twilio credentials
     * PUT /api/notification/twilio/credentials/{id}
     */
    @PutMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> updateTwilioCredentials(
            @PathVariable Long id,
            @Valid @RequestBody TwilioCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = credentialsRepository.findById(id);
            
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        ControllerConstants.MSG_TWILIO_CREDENTIALS_NOT_FOUND + id));
            }
            
            SmsGatewayCredentials credentials = credentialsOpt.get();
            
            // Verify it's a Twilio credential
            if (!ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        ControllerConstants.MSG_CREDENTIAL_WITH_ID + id + ControllerConstants.SUFFIX_NOT_TWILIO_CREDENTIAL));
            }
            
            updateSmsCredentials(credentials, dto);
            credentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Twilio credentials updated successfully"));
        }, "updating Twilio credentials");
    }

    /**
     * Delete Twilio credentials
     * DELETE /api/notification/twilio/credentials/{id}
     */
    @DeleteMapping("/credentials/{id}")
    public ResponseEntity<Map<String, Object>> deleteTwilioCredentials(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = credentialsRepository.findById(id);
            
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        ControllerConstants.MSG_TWILIO_CREDENTIALS_NOT_FOUND + id));
            }
            
            SmsGatewayCredentials credentials = credentialsOpt.get();
            
            // Verify it's a Twilio credential
            if (!ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        ControllerConstants.MSG_CREDENTIAL_WITH_ID + id + ControllerConstants.SUFFIX_NOT_TWILIO_CREDENTIAL));
            }
            
            credentialsRepository.delete(credentials);
            
            log.info("Twilio credentials deleted successfully. ID: {}", id);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Twilio credentials deleted successfully"));
        }, "deleting Twilio credentials");
    }

    /**
     * Validate Twilio credentials
     * POST /api/notification/twilio/validate
     */
    @PostMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateTwilioCredentials(
            @Valid @RequestBody TwilioCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Validating Twilio credentials. Account SID: {}...", 
                BaseControllerUtil.maskAccountSid(dto.getAccountSid()));
            
            boolean isValid = twilioSmsService.validateCredentials(
                dto.getAccountSid(), 
                dto.getAuthToken(), 
                dto.getPhoneNumber()
            );
            
            return ResponseEntity.ok(BaseControllerUtil.buildValidationResponse(
                isValid,
                "Twilio credentials are valid and connection successful",
                "Twilio credentials are invalid. Please check your Account SID, Auth Token, and Phone Number."));
        }, "validating Twilio credentials");
    }

    /**
     * Send SMS notification
     * POST /api/notification/twilio/send
     */
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendSmsNotification(
            @Valid @RequestBody SendSmsRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Sending SMS notification. To: {}", request.getPhoneNumber());
            
            String messageSid = twilioSmsService.sendSms(
                request.getPhoneNumber(), 
                request.getMessage()
            );
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "SMS notification sent successfully");
            response.put(ControllerConstants.KEY_MESSAGE_SID, messageSid);
            response.put(ControllerConstants.FIELD_PHONE_NUMBER, request.getPhoneNumber());
            return ResponseEntity.ok(response);
        }, "sending SMS notification");
    }

    /**
     * Send test SMS notification
     * POST /api/notification/twilio/send-test
     */
    @PostMapping("/send-test")
    public ResponseEntity<Map<String, Object>> sendTestSms(
            @RequestParam String phoneNumber) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            String testMessage = "This is a test SMS notification from Enplan. Your Twilio configuration is working correctly!";
            
            log.info("Sending test SMS notification. To: {}", phoneNumber);
            
            String messageSid = twilioSmsService.sendSms(phoneNumber, testMessage);
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "Test SMS sent successfully to: " + phoneNumber);
            response.put("messageSid", messageSid);
            response.put(ControllerConstants.FIELD_PHONE_NUMBER, phoneNumber);
            return ResponseEntity.ok(response);
        }, "sending test SMS notification");
    }

    /**
     * Create or update WhatsApp credentials
     * POST /api/notification/twilio/whatsapp/credentials
     * 
     * IMPORTANT: This endpoint saves to whatsapp_gateway_credentials table (for WhatsApp only)
     * For SMS credentials, use: POST /api/notification/twilio/credentials
     */
    @PostMapping("/whatsapp/credentials")
    public ResponseEntity<Map<String, Object>> saveWhatsAppCredentials(
            @Valid @RequestBody WhatsAppCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Saving WhatsApp credentials to whatsapp_gateway_credentials table. Account SID: {}...", 
                BaseControllerUtil.maskAccountSid(dto.getAccountSid()));
            
            WhatsAppGatewayCredentials credentials = saveOrUpdateWhatsAppCredentials(dto);
            whatsAppCredentialsRepository.save(credentials);
            
            log.info("WhatsApp credentials saved successfully to whatsapp_gateway_credentials table. ID: {}", credentials.getId());
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "WhatsApp credentials saved successfully to whatsapp_gateway_credentials table");
            response.put("id", credentials.getId());
            response.put("table", "whatsapp_gateway_credentials");
            return ResponseEntity.ok(response);
        }, "saving WhatsApp credentials");
    }
    
    private WhatsAppGatewayCredentials saveOrUpdateWhatsAppCredentials(WhatsAppCredentialsDto dto) {
        Optional<WhatsAppGatewayCredentials> existingOpt = 
            whatsAppCredentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_TWILIO);
        
        WhatsAppGatewayCredentials credentials;
        if (existingOpt.isPresent()) {
            credentials = existingOpt.get();
            updateWhatsAppCredentials(credentials, dto);
        } else {
            credentials = createNewWhatsAppCredentials(dto);
        }
        return credentials;
    }
    
    private void updateWhatsAppCredentials(WhatsAppGatewayCredentials credentials, WhatsAppCredentialsDto dto) {
        credentials.setAccountSid(BaseControllerUtil.trimIfNotNull(dto.getAccountSid()));
        credentials.setAuthToken(BaseControllerUtil.trimIfNotNull(dto.getAuthToken()));
        credentials.setPhoneNumber(BaseControllerUtil.trimIfNotNull(dto.getPhoneNumber()));
        credentials.setUpdatedAt(LocalDateTime.now());
        credentials.setIsActive(true);
    }
    
    private WhatsAppGatewayCredentials createNewWhatsAppCredentials(WhatsAppCredentialsDto dto) {
        WhatsAppGatewayCredentials credentials = new WhatsAppGatewayCredentials();
        credentials.setGatewayName(ControllerConstants.GATEWAY_TWILIO);
        credentials.setAccountSid(BaseControllerUtil.trimIfNotNull(dto.getAccountSid()));
        credentials.setAuthToken(BaseControllerUtil.trimIfNotNull(dto.getAuthToken()));
        credentials.setPhoneNumber(BaseControllerUtil.trimIfNotNull(dto.getPhoneNumber()));
        credentials.setIsActive(true);
        return credentials;
    }

    /**
     * Get all WhatsApp credentials (without sensitive data)
     * GET /api/notification/twilio/whatsapp/credentials
     */
    @GetMapping("/whatsapp/credentials")
    public ResponseEntity<Map<String, Object>> getAllWhatsAppCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            List<WhatsAppGatewayCredentials> credentialsList = whatsAppCredentialsRepository.findAll()
                .stream()
                .filter(c -> ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(c.getGatewayName()))
                .toList();
            
            List<Map<String, Object>> configList = credentialsList.stream()
                .map(BaseControllerUtil::mapWhatsAppCredentialsToResponse)
                .toList();
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "WhatsApp credentials retrieved successfully", configList));
        }, "retrieving WhatsApp credentials");
    }

    /**
     * Get active WhatsApp credentials (without sensitive data)
     * GET /api/notification/twilio/whatsapp/credentials/active
     */
    @GetMapping("/whatsapp/credentials/active")
    public ResponseEntity<Map<String, Object>> getActiveWhatsAppCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<WhatsAppGatewayCredentials> credentialsOpt = 
                whatsAppCredentialsRepository.findByGatewayNameAndIsActiveTrue(ControllerConstants.GATEWAY_TWILIO);
            
            if (credentialsOpt.isPresent()) {
                Map<String, Object> data = BaseControllerUtil.mapWhatsAppCredentialsToResponse(credentialsOpt.get());
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Active WhatsApp credentials retrieved successfully", data));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse("No active WhatsApp credentials found"));
            }
        }, "retrieving active WhatsApp credentials");
    }

    /**
     * Get WhatsApp credentials by ID (without sensitive data)
     * GET /api/notification/twilio/whatsapp/credentials/{id}
     */
    @GetMapping("/whatsapp/credentials/{id}")
    public ResponseEntity<Map<String, Object>> getWhatsAppCredentialsById(
            @PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<WhatsAppGatewayCredentials> credentialsOpt = whatsAppCredentialsRepository.findById(id);
            
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        ControllerConstants.MSG_WHATSAPP_CREDENTIALS_NOT_FOUND + id));
            }
            
            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            
            // Verify it's a Twilio credential
            if (!ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "Credential with ID " + id + ControllerConstants.SUFFIX_NOT_TWILIO_CREDENTIAL));
            }
            
            Map<String, Object> data = BaseControllerUtil.mapWhatsAppCredentialsToResponse(credentials);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "WhatsApp credentials retrieved successfully", data));
        }, "retrieving WhatsApp credentials");
    }

    /**
     * Update WhatsApp credentials
     * PUT /api/notification/twilio/whatsapp/credentials/{id}
     */
    @PutMapping("/whatsapp/credentials/{id}")
    public ResponseEntity<Map<String, Object>> updateWhatsAppCredentials(
            @PathVariable Long id,
            @Valid @RequestBody WhatsAppCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<WhatsAppGatewayCredentials> credentialsOpt = whatsAppCredentialsRepository.findById(id);
            
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        ControllerConstants.MSG_WHATSAPP_CREDENTIALS_NOT_FOUND + id));
            }
            
            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            
            // Verify it's a Twilio credential
            if (!ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        ControllerConstants.MSG_CREDENTIAL_WITH_ID + id + ControllerConstants.SUFFIX_NOT_TWILIO_CREDENTIAL));
            }
            
            updateWhatsAppCredentials(credentials, dto);
            whatsAppCredentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "WhatsApp credentials updated successfully"));
        }, "updating WhatsApp credentials");
    }

    /**
     * Delete WhatsApp credentials
     * DELETE /api/notification/twilio/whatsapp/credentials/{id}
     */
    @DeleteMapping("/whatsapp/credentials/{id}")
    public ResponseEntity<Map<String, Object>> deleteWhatsAppCredentials(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<WhatsAppGatewayCredentials> credentialsOpt = whatsAppCredentialsRepository.findById(id);
            
            if (credentialsOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        ControllerConstants.MSG_WHATSAPP_CREDENTIALS_NOT_FOUND + id));
            }
            
            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            
            // Verify it's a Twilio credential
            if (!ControllerConstants.GATEWAY_TWILIO.equalsIgnoreCase(credentials.getGatewayName())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        ControllerConstants.MSG_CREDENTIAL_WITH_ID + id + ControllerConstants.SUFFIX_NOT_TWILIO_CREDENTIAL));
            }
            
            whatsAppCredentialsRepository.delete(credentials);
            
            log.info("WhatsApp credentials deleted successfully. ID: {}", id);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "WhatsApp credentials deleted successfully"));
        }, "deleting WhatsApp credentials");
    }

    /**
     * Validate WhatsApp credentials
     * POST /api/notification/twilio/whatsapp/validate-credentials
     */
    @PostMapping("/whatsapp/validate-credentials")
    public ResponseEntity<Map<String, Object>> validateWhatsAppCredentials(
            @Valid @RequestBody WhatsAppCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Validating WhatsApp credentials. Account SID: {}...", 
                BaseControllerUtil.maskAccountSid(dto.getAccountSid()));
            
            // Use the SMS service validation method (same Twilio API)
            boolean isValid = twilioSmsService.validateCredentials(
                dto.getAccountSid(), 
                dto.getAuthToken(), 
                dto.getPhoneNumber()
            );
            
            return ResponseEntity.ok(BaseControllerUtil.buildValidationResponse(
                isValid,
                "WhatsApp credentials are valid and connection successful",
                "WhatsApp credentials are invalid. Please check your Account SID, Auth Token, and Phone Number."));
        }, "validating WhatsApp credentials");
    }

    /**
     * Send WhatsApp notification
     * POST /api/notification/twilio/whatsapp/send
     */
    @PostMapping("/whatsapp/send")
    public ResponseEntity<Map<String, Object>> sendWhatsAppNotification(
            @Valid @RequestBody SendWhatsAppRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Sending WhatsApp notification. To: {}", request.getPhoneNumber());
            
            String messageSid = twilioWhatsAppService.sendWhatsApp(
                request.getPhoneNumber(), 
                request.getMessage()
            );
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "WhatsApp notification sent successfully");
            response.put(ControllerConstants.KEY_MESSAGE_SID, messageSid);
            response.put(ControllerConstants.FIELD_PHONE_NUMBER, request.getPhoneNumber());
            
            // Add opt-in guidance for sandbox users
            Map<String, Object> validation = twilioWhatsAppService.validateWhatsAppConfiguration();
            if (validation.containsKey("looksLikeSandbox") && Boolean.TRUE.equals(validation.get("looksLikeSandbox"))) {
                response.put("optInRequired", true);
                response.put("optInNote", "If the recipient doesn't receive the message, they may need to opt-in to the WhatsApp Sandbox. " +
                    "Use GET /api/notification/twilio/whatsapp/opt-in-instructions for detailed steps.");
                response.put("checkStatusUrl", "/api/notification/twilio/whatsapp/message-status/" + messageSid);
            }
            
            return ResponseEntity.ok(response);
        }, "sending WhatsApp notification");
    }

    /**
     * Send test WhatsApp notification
     * POST /api/notification/twilio/whatsapp/send-test
     */
    @PostMapping("/whatsapp/send-test")
    public ResponseEntity<Map<String, Object>> sendTestWhatsApp(
            @RequestParam String phoneNumber) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            String testMessage = "This is a test WhatsApp notification from Enplan. Your Twilio configuration is working correctly!";
            
            log.info("Sending test WhatsApp notification. To: {}", phoneNumber);
            
            String messageSid = twilioWhatsAppService.sendWhatsApp(phoneNumber, testMessage);
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "Test WhatsApp sent successfully to: " + phoneNumber);
            response.put("messageSid", messageSid);
            response.put(ControllerConstants.FIELD_PHONE_NUMBER, phoneNumber);
            return ResponseEntity.ok(response);
        }, "sending test WhatsApp notification");
    }

    /**
     * Validate WhatsApp configuration
     * GET /api/notification/twilio/whatsapp/validate
     */
    @GetMapping("/whatsapp/validate")
    public ResponseEntity<Map<String, Object>> validateWhatsAppConfiguration() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Validating WhatsApp configuration");
            
            Map<String, Object> validationResult = twilioWhatsAppService.validateWhatsAppConfiguration();
            
            return ResponseEntity.ok(validationResult);
        }, "validating WhatsApp configuration");
    }

    /**
     * Get opt-in instructions for WhatsApp Sandbox
     * GET /api/notification/twilio/whatsapp/opt-in-instructions
     * 
     * This endpoint provides instructions on how recipients can join the WhatsApp Sandbox
     * to receive messages. Useful when messages are not being delivered.
     */
    @GetMapping("/whatsapp/opt-in-instructions")
    public ResponseEntity<Map<String, Object>> getOptInInstructions() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Getting WhatsApp opt-in instructions");
            
            Map<String, Object> instructions = twilioWhatsAppService.getOptInInstructions();
            
            return ResponseEntity.ok(instructions);
        }, "getting opt-in instructions");
    }

    /**
     * Check WhatsApp message status
     * GET /api/notification/twilio/whatsapp/message-status/{messageSid}
     * 
     * This endpoint checks the delivery status of a sent WhatsApp message.
     * Useful for troubleshooting delivery issues.
     */
    @GetMapping("/whatsapp/message-status/{messageSid}")
    public ResponseEntity<Map<String, Object>> checkMessageStatus(
            @PathVariable String messageSid) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Checking WhatsApp message status. Message SID: {}", messageSid);
            
            Map<String, Object> statusResult = twilioWhatsAppService.checkMessageStatus(messageSid);
            
            return ResponseEntity.ok(statusResult);
        }, "checking message status");
    }
}

