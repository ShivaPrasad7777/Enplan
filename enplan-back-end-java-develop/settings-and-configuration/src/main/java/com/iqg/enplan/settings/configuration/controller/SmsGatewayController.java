package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.NexmoCredentialsDto;
import com.iqg.enplan.settings.configuration.dto.TwilioCredentialsDto;
import com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.SmsGatewayCredentialsRepository;
import com.iqg.enplan.settings.configuration.service.NexmoSmsService;
import com.iqg.enplan.settings.configuration.service.TwilioSmsService;
import jakarta.validation.Valid;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/sms-gateway")
public class SmsGatewayController {

    private static final String MSG_TWILIO_NOT_FOUND = "Twilio credentials not found";
    private static final String MSG_TWILIO_NOT_FOUND_WITH_HINT =
            "Twilio credentials not found. Use POST /api/sms-gateway/twilio/credentials to create new credentials.";
    private static final String MSG_NEXMO_NOT_FOUND = "Nexmo credentials not found";
    private static final String MSG_NEXMO_NOT_FOUND_WITH_HINT =
            "Nexmo credentials not found. Use POST /api/sms-gateway/nexmo/credentials to create new credentials.";

    private final SmsGatewayCredentialsRepository credentialsRepository;
    private final TwilioSmsService twilioSmsService;
    private final NexmoSmsService nexmoSmsService;
    
    public SmsGatewayController(
            SmsGatewayCredentialsRepository credentialsRepository,
            TwilioSmsService twilioSmsService,
            NexmoSmsService nexmoSmsService) {
        this.credentialsRepository = credentialsRepository;
        this.twilioSmsService = twilioSmsService;
        this.nexmoSmsService = nexmoSmsService;
    }

    /**
     * Save or update Twilio credentials
     * POST /api/sms-gateway/twilio/credentials
     */
    @PostMapping("/twilio/credentials")
    public ResponseEntity<Map<String, Object>> saveTwilioCredentials(
            @Valid @RequestBody TwilioCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            // Check if credentials already exist
            Optional<SmsGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_TWILIO);
            
            SmsGatewayCredentials credentials;
            if (existingOpt.isPresent()) {
                credentials = existingOpt.get();
                credentials.setAccountSid(BaseControllerUtil.trimIfNotNull(dto.getAccountSid()));
                credentials.setAuthToken(BaseControllerUtil.trimIfNotNull(dto.getAuthToken()));
                credentials.setPhoneNumber(BaseControllerUtil.trimIfNotNull(dto.getPhoneNumber()));
                credentials.setUpdatedAt(LocalDateTime.now());
            } else {
                credentials = new SmsGatewayCredentials();
                credentials.setGatewayName(ControllerConstants.GATEWAY_TWILIO);
                credentials.setAccountSid(BaseControllerUtil.trimIfNotNull(dto.getAccountSid()));
                credentials.setAuthToken(BaseControllerUtil.trimIfNotNull(dto.getAuthToken()));
                credentials.setPhoneNumber(BaseControllerUtil.trimIfNotNull(dto.getPhoneNumber()));
                credentials.setIsActive(true);
            }
            
            credentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Twilio credentials saved successfully"));
        }, "saving Twilio credentials");
    }

    /**
     * Validate Twilio credentials
     * POST /api/sms-gateway/twilio/validate
     */
    @PostMapping("/twilio/validate")
    public ResponseEntity<Map<String, Object>> validateTwilioCredentials(
            @Valid @RequestBody TwilioCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            boolean isValid = twilioSmsService.validateCredentials(
                dto.getAccountSid(), 
                dto.getAuthToken(), 
                dto.getPhoneNumber()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put(ControllerConstants.KEY_SUCCESS, isValid);
            response.put(ControllerConstants.KEY_MESSAGE, isValid ? 
                "Twilio credentials are valid" : 
                "Twilio credentials are invalid. Please check your Account SID, Auth Token, and Phone Number.");
            
            return ResponseEntity.ok(response);
        }, "validating Twilio credentials");
    }

    /**
     * Get Twilio credentials (without sensitive data)
     * GET /api/sms-gateway/twilio/credentials
     */
    @GetMapping("/twilio/credentials")
    public ResponseEntity<Map<String, Object>> getTwilioCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_TWILIO);
            
            if (credentialsOpt.isPresent()) {
                Map<String, Object> data = BaseControllerUtil.mapSmsCredentialsToResponse(credentialsOpt.get());
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Twilio credentials retrieved successfully", data));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(MSG_TWILIO_NOT_FOUND));
            }
        }, "retrieving Twilio credentials");
    }

    /**
     * Get all SMS gateway credentials
     * GET /api/sms-gateway/credentials
     */
    @GetMapping("/credentials")
    public ResponseEntity<List<SmsGatewayCredentials>> getAllCredentials() {
        List<SmsGatewayCredentials> credentials = credentialsRepository.findAll();
        // In production, mask sensitive fields
        return ResponseEntity.ok(credentials);
    }

    /**
     * Save or update Nexmo credentials
     * POST /api/sms-gateway/nexmo/credentials
     */
    @PostMapping("/nexmo/credentials")
    public ResponseEntity<Map<String, Object>> saveNexmoCredentials(
            @Valid @RequestBody NexmoCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Saving Nexmo credentials. API Key: {}, Brand Name: {}", 
                BaseControllerUtil.maskApiKey(dto.getApiKey()),
                dto.getBrandName());

            // Validate brand name first to avoid repository calls for invalid input
            BaseControllerUtil.BrandNameValidationResult brandNameResult =
                BaseControllerUtil.validateAndNormalizeNexmoBrandName(dto.getBrandName());
            if (!brandNameResult.isValid()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        brandNameResult.getErrorMessage()));
            }

            java.util.Optional<SmsGatewayCredentials> existingOpt =
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_NEXMO);

            java.util.Map<String, Object> helperResult = BaseControllerUtil.buildOrUpdateNexmoCredentials(dto, existingOpt);
            if (helperResult.containsKey(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY)) {
                @SuppressWarnings("unchecked")
                ResponseEntity<Map<String, Object>> err = (ResponseEntity<Map<String, Object>>) helperResult.get(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY);
                return err;
            }

            SmsGatewayCredentials credentials = (SmsGatewayCredentials) helperResult.get("credentials");
            credentialsRepository.save(credentials);

            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Nexmo credentials saved successfully"));
        }, "saving Nexmo credentials");
    }

    /**
     * Validate Nexmo credentials
     * POST /api/sms-gateway/nexmo/validate
     */
    @PostMapping("/nexmo/validate")
    public ResponseEntity<Map<String, Object>> validateNexmoCredentials(
            @Valid @RequestBody NexmoCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            boolean isValid = nexmoSmsService.validateCredentials(
                dto.getApiKey(), 
                dto.getApiSecret(), 
                dto.getBrandName()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put(ControllerConstants.KEY_SUCCESS, isValid);
            response.put(ControllerConstants.KEY_MESSAGE, isValid ? 
                "Nexmo credentials are valid" : 
                "Nexmo credentials are invalid. Please check your API Key, API Secret, and Brand Name.");
            
            return ResponseEntity.ok(response);
        }, "validating Nexmo credentials");
    }

    /**
     * Get Nexmo credentials (without sensitive data)
     * GET /api/sms-gateway/nexmo/credentials
     */
    @GetMapping("/nexmo/credentials")
    public ResponseEntity<Map<String, Object>> getNexmoCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_NEXMO);
            
            if (credentialsOpt.isPresent()) {
                SmsGatewayCredentials credentials = credentialsOpt.get();
                Map<String, Object> data = BaseControllerUtil.mapSmsCredentialsToResponse(credentialsOpt.get());
                data.put("brandName", credentials.getBrandName());
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Nexmo credentials retrieved successfully", data));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(MSG_NEXMO_NOT_FOUND));
            }
        }, "retrieving Nexmo credentials");
    }

    /**
     * Update Twilio credentials
     * PUT /api/sms-gateway/twilio/credentials
     * Use this endpoint to edit/update existing Twilio credentials
     */
    @PutMapping("/twilio/credentials")
    public ResponseEntity<Map<String, Object>> updateTwilioCredentials(
            @Valid @RequestBody TwilioCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Updating Twilio credentials. Account SID: {}...", 
                BaseControllerUtil.maskAccountSid(dto.getAccountSid()));
            
            // Check if credentials exist
            Optional<SmsGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_TWILIO);
            
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        MSG_TWILIO_NOT_FOUND_WITH_HINT));
            }
            
            SmsGatewayCredentials credentials = existingOpt.get();
            credentials.setAccountSid(BaseControllerUtil.trimIfNotNull(dto.getAccountSid()));
            credentials.setAuthToken(BaseControllerUtil.trimIfNotNull(dto.getAuthToken()));
            credentials.setPhoneNumber(BaseControllerUtil.trimIfNotNull(dto.getPhoneNumber()));
            credentials.setUpdatedAt(LocalDateTime.now());
            credentials.setIsActive(true);
            
            credentialsRepository.save(credentials);
            
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Twilio credentials updated successfully"));
        }, "updating Twilio credentials");
    }

    /**
     * Update Nexmo credentials
     * PUT /api/sms-gateway/nexmo/credentials
     * Use this endpoint to edit/update existing Nexmo credentials
     */
    @PutMapping("/nexmo/credentials")
    public ResponseEntity<Map<String, Object>> updateNexmoCredentials(
            @Valid @RequestBody NexmoCredentialsDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Updating Nexmo credentials. API Key: {}, Brand Name: {}", 
                BaseControllerUtil.maskApiKey(dto.getApiKey()),
                dto.getBrandName());

            // Validate brand name first to avoid repository calls for invalid input
            BaseControllerUtil.BrandNameValidationResult brandNameResult =
                BaseControllerUtil.validateAndNormalizeNexmoBrandName(dto.getBrandName());
            if (!brandNameResult.isValid()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        brandNameResult.getErrorMessage()));
            }

            Optional<SmsGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_NEXMO);

            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        MSG_NEXMO_NOT_FOUND_WITH_HINT));
            }

            java.util.Map<String, Object> helperResult = BaseControllerUtil.buildOrUpdateNexmoCredentials(dto, existingOpt);
            if (helperResult.containsKey(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY)) {
                @SuppressWarnings("unchecked")
                ResponseEntity<Map<String, Object>> err = (ResponseEntity<Map<String, Object>>) helperResult.get(BaseControllerUtil.HELPER_ERROR_RESPONSE_KEY);
                return err;
            }

            SmsGatewayCredentials credentials = (SmsGatewayCredentials) helperResult.get("credentials");
            credentialsRepository.save(credentials);

            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Nexmo credentials updated successfully"));
        }, "updating Nexmo credentials");
    }

    /**
     * Delete Twilio credentials
     * DELETE /api/sms-gateway/twilio/credentials
     * Use this endpoint to delete/remove Twilio credentials
     */
    @DeleteMapping("/twilio/credentials")
    public ResponseEntity<Map<String, Object>> deleteTwilioCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_TWILIO);
            
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(MSG_TWILIO_NOT_FOUND));
            }
            
            credentialsRepository.delete(existingOpt.get());
            
            log.info("Twilio credentials deleted successfully");
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Twilio credentials deleted successfully"));
        }, "deleting Twilio credentials");
    }

    /**
     * Delete Nexmo credentials
     * DELETE /api/sms-gateway/nexmo/credentials
     * Use this endpoint to delete/remove Nexmo credentials
     */
    @DeleteMapping("/nexmo/credentials")
    public ResponseEntity<Map<String, Object>> deleteNexmoCredentials() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<SmsGatewayCredentials> existingOpt = 
                credentialsRepository.findByGatewayName(ControllerConstants.GATEWAY_NEXMO);
            
            if (existingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(MSG_NEXMO_NOT_FOUND));
            }
            
            credentialsRepository.delete(existingOpt.get());
            
            log.info("Nexmo credentials deleted successfully");
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Nexmo credentials deleted successfully"));
        }, "deleting Nexmo credentials");
    }

}




