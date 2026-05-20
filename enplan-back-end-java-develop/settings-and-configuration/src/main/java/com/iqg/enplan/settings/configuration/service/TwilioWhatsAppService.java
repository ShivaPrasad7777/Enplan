package com.iqg.enplan.settings.configuration.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import com.iqg.enplan.settings.configuration.exception.ChannelIntegrationException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import com.iqg.enplan.settings.configuration.model.WhatsAppGatewayCredentials;
import com.iqg.enplan.settings.configuration.repository.WhatsAppGatewayCredentialsRepository;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class TwilioWhatsAppService {

    private static final String GATEWAY_NAME_TWILIO = "Twilio";
    private static final String ERROR_CREDENTIALS_NOT_FOUND = "Twilio WhatsApp credentials not found or not active in whatsapp_gateway_credentials table";
    private static final String WHATSAPP_PREFIX = "whatsapp:";
    private static final String JSON_KEY_VALID = "valid";
    private static final String JSON_KEY_MESSAGE = "message";
    private static final String JSON_KEY_SETUP_REQUIRED = "setupRequired";
    private static final String JSON_KEY_SETUP_GUIDE = "setupGuide";
    private static final String SETUP_GUIDE_URL = "https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn";
    private static final String JSON_KEY_SANDBOX_URL = "sandboxUrl";
    private static final String JSON_KEY_ERROR_CODE = "errorCode";
    private static final String JSON_KEY_ERROR = "error";
    private static final String JSON_KEY_ACTION_REQUIRED = "actionRequired";
    private static final String JSON_KEY_GUIDANCE = "guidance";

    private final WhatsAppGatewayCredentialsRepository credentialsRepository;

    /**
     * Sends a WhatsApp notification using Twilio
     * 
     * IMPORTANT: This method reads credentials from whatsapp_gateway_credentials table
     * (NOT from sms_gateway_credentials table)
     * 
     * @param phoneNumber Recipient phone number (E.164 format: +1234567890)
     * @param messageText The message text to send
     * @return Message SID if sent successfully, null otherwise
     */
    public String sendWhatsApp(String phoneNumber, String messageText) {
        try {
            // Read from whatsapp_gateway_credentials table
            Optional<WhatsAppGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(GATEWAY_NAME_TWILIO);
            
            if (credentialsOpt.isEmpty()) {
                log.error(ERROR_CREDENTIALS_NOT_FOUND);
                throw new ChannelIntegrationException("Twilio WhatsApp credentials not found or not active. Please configure WhatsApp credentials first using POST /api/notification/twilio/whatsapp/credentials", GATEWAY_NAME_TWILIO);
            }

            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            
            // Initialize Twilio with credentials (thread-safe, can be called multiple times)
            Twilio.init(credentials.getAccountSid(), credentials.getAuthToken());
            
            // Format phone numbers with whatsapp: prefix
            String fromWhatsApp = WHATSAPP_PREFIX + credentials.getPhoneNumber();
            String toWhatsApp = WHATSAPP_PREFIX + phoneNumber;
            
            // Create and send WhatsApp message
            Message message = Message.creator(
                    new PhoneNumber(toWhatsApp),
                    new PhoneNumber(fromWhatsApp),
                    messageText
            ).create();
            
            String messageStatus = message.getStatus().toString();
            log.info("WhatsApp notification sent successfully. Message SID: {}, To: {}, Status: {}", 
                message.getSid(), phoneNumber, messageStatus);
            
            // Check if message status indicates potential delivery issues
            // Status can be: queued, sending, sent, delivered, undelivered, failed
            if ("queued".equalsIgnoreCase(messageStatus) || "sending".equalsIgnoreCase(messageStatus)) {
                log.warn("WhatsApp message is queued/sending. If recipient doesn't receive it, they may need to opt-in to the sandbox. " +
                    "For Twilio WhatsApp Sandbox, recipients must send the join code to the sandbox number first.");
            } else if ("undelivered".equalsIgnoreCase(messageStatus) || "failed".equalsIgnoreCase(messageStatus)) {
                log.error("WhatsApp message delivery failed. Status: {}. Recipient may need to opt-in to the sandbox.", messageStatus);
                throw new ChannelIntegrationException("WhatsApp message could not be delivered. Status: " + messageStatus + 
                    ". The recipient phone number may not be registered in your WhatsApp Sandbox. " +
                    "For free trial, recipients must join your sandbox first by sending the join code to your sandbox number.", GATEWAY_NAME_TWILIO);
            }
            
            return message.getSid();
            
        } catch (com.twilio.exception.ApiException e) {
            log.error("Twilio API error sending WhatsApp to {}: {} - {}", 
                phoneNumber, e.getCode(), e.getMessage());
            
            // Provide helpful error messages for common errors
            String errorMessage = e.getMessage();
            if (e.getCode() != null && e.getCode() == 63007) {
                errorMessage = "WhatsApp is not enabled for this phone number. " +
                    "Please set up WhatsApp Sandbox in Twilio Console or use a WhatsApp-enabled number. " +
                    "See: " + SETUP_GUIDE_URL;
            } else if (e.getCode() != null && e.getCode() == 21608) {
                errorMessage = "The recipient phone number is not registered in your WhatsApp Sandbox. " +
                    "For free trial, recipients must join your sandbox first by sending the join code to your sandbox number. " +
                    "IMPORTANT: Even if you've joined before, you may need to re-join if the opt-in status expired. " +
                    "To fix this: 1) Get your join code from Twilio Console (e.g., 'join note-common'), " +
                    "2) Send the join code to your sandbox number via WhatsApp, " +
                    "3) Wait for confirmation, then try sending again.";
            }
            
            throw new ChannelIntegrationException("Failed to send WhatsApp: " + errorMessage + " (Code: " + e.getCode() + ")", GATEWAY_NAME_TWILIO, e);
        } catch (Exception e) {
            log.error("Failed to send WhatsApp to {}: {}", phoneNumber, e.getMessage(), e);
            throw new ChannelIntegrationException("Failed to send WhatsApp: " + e.getMessage(), GATEWAY_NAME_TWILIO, e);
        }
    }

    /**
     * Sends an OTP WhatsApp message using Twilio
     * 
     * IMPORTANT: This method reads credentials from whatsapp_gateway_credentials table
     * (NOT from sms_gateway_credentials table)
     * 
     * @param phoneNumber Recipient phone number (E.164 format: +1234567890)
     * @param otpCode The OTP code to send
     * @return true if sent successfully, false otherwise
     */
    public boolean sendOtpWhatsApp(String phoneNumber, String otpCode) {
        try {
            // Read from whatsapp_gateway_credentials table
            Optional<WhatsAppGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(GATEWAY_NAME_TWILIO);
            
            if (credentialsOpt.isEmpty()) {
                log.error(ERROR_CREDENTIALS_NOT_FOUND);
                return false;
            }

            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            
            // Initialize Twilio with credentials
            Twilio.init(credentials.getAccountSid(), credentials.getAuthToken());
            
            // Format phone numbers with whatsapp: prefix
            String fromWhatsApp = WHATSAPP_PREFIX + credentials.getPhoneNumber();
            String toWhatsApp = WHATSAPP_PREFIX + phoneNumber;
            
            // Create message
            String messageBody = String.format("Your OTP code is: %s. This code will expire in a few minutes.", otpCode);
            
            Message message = Message.creator(
                    new PhoneNumber(toWhatsApp),
                    new PhoneNumber(fromWhatsApp),
                    messageBody
            ).create();
            
            log.info("OTP WhatsApp sent successfully. Message SID: {}, To: {}, Status: {}", 
                message.getSid(), phoneNumber, message.getStatus());
            return true;
            
        } catch (com.twilio.exception.ApiException e) {
            log.error("Twilio API error sending OTP WhatsApp to {}: {} - {}", 
                phoneNumber, e.getCode(), e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("Failed to send OTP WhatsApp to {}: {}", phoneNumber, e.getMessage(), e);
            return false;
        }
    }

    /**
     * Validates WhatsApp configuration and provides setup guidance
     * 
     * IMPORTANT: This method reads credentials from whatsapp_gateway_credentials table
     * (NOT from sms_gateway_credentials table)
     * 
     * @return Map with validation result and helpful messages
     */
    public java.util.Map<String, Object> validateWhatsAppConfiguration() {
        java.util.Map<String, Object> result = new java.util.HashMap<>();
        
        try {
            // Read from whatsapp_gateway_credentials table
            Optional<WhatsAppGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(GATEWAY_NAME_TWILIO);
            
            if (credentialsOpt.isEmpty()) {
                result.put(JSON_KEY_VALID, false);
                result.put(JSON_KEY_MESSAGE, ERROR_CREDENTIALS_NOT_FOUND);
                result.put(JSON_KEY_SETUP_REQUIRED, true);
                result.put(JSON_KEY_SETUP_GUIDE, "Please configure WhatsApp credentials first using POST /api/notification/twilio/whatsapp/credentials");
                result.put("setupUrl", "https://console.twilio.com/");
                result.put("table", "whatsapp_gateway_credentials");
                return result;
            }

            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            
            if (credentials.getPhoneNumber() == null || credentials.getPhoneNumber().trim().isEmpty()) {
                result.put(JSON_KEY_VALID, false);
                result.put(JSON_KEY_MESSAGE, "Phone number is not configured");
                result.put(JSON_KEY_SETUP_REQUIRED, true);
                result.put(JSON_KEY_SETUP_GUIDE, "Please configure a WhatsApp-enabled phone number. Use WhatsApp Sandbox number for free trial.");
                result.put(JSON_KEY_SANDBOX_URL, SETUP_GUIDE_URL);
                return result;
            }
            
            // Check if phone number looks like a WhatsApp Sandbox number
            // Common Twilio WhatsApp Sandbox numbers start with +1415
            String phoneNumber = credentials.getPhoneNumber().trim();
            boolean looksLikeSandbox = phoneNumber.startsWith("+1415") || phoneNumber.startsWith("+1 415");
            
            result.put("phoneNumber", phoneNumber);
            result.put("looksLikeSandbox", looksLikeSandbox);
            
            // Provide guidance based on phone number
            if (looksLikeSandbox) {
                result.put(JSON_KEY_VALID, true);
                result.put(JSON_KEY_MESSAGE, "Phone number appears to be a WhatsApp Sandbox number. Make sure you've joined the sandbox.");
                result.put("nextSteps", new String[]{
                    "1. Join the sandbox by sending the join code to the sandbox number via WhatsApp",
                    "2. Ensure recipients also join your sandbox (for free trial)",
                    "3. Try sending a test message"
                });
                result.put(JSON_KEY_SANDBOX_URL, SETUP_GUIDE_URL);
            } else {
                result.put(JSON_KEY_VALID, false);
                result.put(JSON_KEY_MESSAGE, "Phone number does not appear to be a WhatsApp Sandbox number. WhatsApp may not be enabled for this number.");
                result.put(JSON_KEY_ERROR_CODE, 63007);
                result.put(JSON_KEY_SETUP_REQUIRED, true);
                result.put(JSON_KEY_SETUP_GUIDE, "To fix Error 63007, you need to either:");
                result.put("options", new String[]{
                    "Option 1 (Free): Use WhatsApp Sandbox - Go to Twilio Console → Messaging → Try it out → Send a WhatsApp message",
                    "Option 2 (Paid): Request WhatsApp Business API access for your existing number"
                });
                result.put(JSON_KEY_SANDBOX_URL, SETUP_GUIDE_URL);
                result.put("whatsappBusinessUrl", "https://console.twilio.com/us1/develop/sms/senders/whatsapp");
            }
            
        } catch (Exception e) {
            log.error("Error validating WhatsApp configuration: {}", e.getMessage(), e);
            result.put(JSON_KEY_VALID, false);
            result.put(JSON_KEY_MESSAGE, "Error validating WhatsApp configuration: " + e.getMessage());
        }
        
        return result;
    }

    /**
     * Gets opt-in instructions for WhatsApp Sandbox
     * This helps users understand how to join the sandbox to receive messages
     * 
     * @return Map with opt-in instructions and sandbox details
     */
    public java.util.Map<String, Object> getOptInInstructions() {
        java.util.Map<String, Object> result = new java.util.HashMap<>();
        
        try {
            Optional<WhatsAppGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(GATEWAY_NAME_TWILIO);
            
            if (credentialsOpt.isEmpty()) {
                result.put(JSON_KEY_ERROR, "Twilio WhatsApp credentials not found or not active");
                result.put(JSON_KEY_MESSAGE, "Please configure WhatsApp credentials first");
                return result;
            }

            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            String phoneNumber = credentials.getPhoneNumber();
            
            result.put("sandboxNumber", phoneNumber);
            result.put("instructions", new String[]{
                "1. Go to Twilio Console: " + SETUP_GUIDE_URL + ",",
                "2. Find your join code (e.g., 'join note-common')",
                "3. Open WhatsApp on your phone",
                "4. Send the join code to " + phoneNumber + " via WhatsApp",
                "5. Wait for confirmation message from Twilio",
                "6. Now you can receive WhatsApp messages from this service"
            });
            result.put("importantNotes", new String[]{
                "You may need to re-join if you haven't received messages in 24 hours.",
                "The opt-in status can expire, requiring you to join again.",
                "Opt-in is required for Twilio WhatsApp Sandbox (free trial).",
                "Once you upgrade to WhatsApp Business API, opt-in is not required."
            });
            result.put("consoleUrl", SETUP_GUIDE_URL);
            result.put("upgradeUrl", "https://console.twilio.com/us1/develop/sms/senders/whatsapp");
            
        } catch (Exception e) {
            log.error("Error getting opt-in instructions: {}", e.getMessage(), e);
            result.put(JSON_KEY_ERROR, "Error getting opt-in instructions: " + e.getMessage());
        }
        
        return result;
    }

    /**
     * Checks the status of a sent WhatsApp message
     * Useful for verifying if a message was delivered or if there were delivery issues
     * 
     * @param messageSid The Message SID returned when sending the message
     * @return Map with message status and details
     */
    public java.util.Map<String, Object> checkMessageStatus(String messageSid) {
        java.util.Map<String, Object> result = new java.util.HashMap<>();
        
        try {
            Optional<WhatsAppGatewayCredentials> credentialsOpt = 
                credentialsRepository.findByGatewayNameAndIsActiveTrue(GATEWAY_NAME_TWILIO);
            
            if (credentialsOpt.isEmpty()) {
                result.put(JSON_KEY_ERROR, "Twilio WhatsApp credentials not found or not active");
                return result;
            }

            WhatsAppGatewayCredentials credentials = credentialsOpt.get();
            Twilio.init(credentials.getAccountSid(), credentials.getAuthToken());
            
            // Fetch message status from Twilio
            Message message = Message.fetcher(messageSid).fetch();
            
            result.put("messageSid", message.getSid());
            result.put("status", message.getStatus().toString());
            result.put("to", message.getTo());
            result.put("from", message.getFrom());
            result.put("dateCreated", message.getDateCreated());
            result.put("dateSent", message.getDateSent());
            result.put("dateUpdated", message.getDateUpdated());
            result.put(JSON_KEY_ERROR_CODE, message.getErrorCode());
            result.put("errorMessage", message.getErrorMessage());
            
            // Provide helpful guidance based on status
            String status = message.getStatus().toString();
            if ("undelivered".equalsIgnoreCase(status) || "failed".equalsIgnoreCase(status)) {
                result.put(JSON_KEY_ACTION_REQUIRED, true);
                result.put(JSON_KEY_GUIDANCE, "Message delivery failed. The recipient may need to opt-in to the WhatsApp Sandbox. " +
                    "Use GET /api/notification/twilio/whatsapp/opt-in-instructions for opt-in steps.");
            } else if ("queued".equalsIgnoreCase(status) || "sending".equalsIgnoreCase(status)) {
                result.put(JSON_KEY_ACTION_REQUIRED, false);
                result.put(JSON_KEY_GUIDANCE, "Message is being processed. If it remains in this status, the recipient may need to opt-in.");
            } else if ("delivered".equalsIgnoreCase(status)) {
                result.put(JSON_KEY_ACTION_REQUIRED, false);
                result.put(JSON_KEY_GUIDANCE, "Message was successfully delivered.");
            } else if ("sent".equalsIgnoreCase(status)) {
                result.put(JSON_KEY_ACTION_REQUIRED, false);
                result.put(JSON_KEY_GUIDANCE, "Message was sent but delivery status is pending.");
            }
            
        } catch (com.twilio.exception.ApiException e) {
            log.error("Twilio API error checking message status: {} - {}", e.getCode(), e.getMessage());
            result.put(JSON_KEY_ERROR, "Failed to check message status: " + e.getMessage());
            result.put(JSON_KEY_ERROR_CODE, e.getCode());
        } catch (Exception e) {
            log.error("Error checking message status: {}", e.getMessage(), e);
            result.put(JSON_KEY_ERROR, "Error checking message status: " + e.getMessage());
        }
        
        return result;
    }
}

