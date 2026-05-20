package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.model.SamlResponse;
import com.iqg.enplan.settings.configuration.service.SamlResponseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/sso/saml")
@Tag(name = "SAML Capture", description = "Capture and retrieve SAML responses posted by providers")
public class SamlCaptureController {

    private final SamlResponseService samlService;
    private final String frontendBaseUrl;

    @Autowired
    public SamlCaptureController(SamlResponseService samlService,
                                 @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl) {
        this.samlService = samlService;
        this.frontendBaseUrl = frontendBaseUrl;
    }

    @PostMapping(value = "/capture", consumes = "application/x-www-form-urlencoded")
    @Operation(summary = "Capture SAML response", description = "Endpoint to capture SAMLResponse POSTed by Microsoft or other providers. Redirects to frontend after saving.")
    public ResponseEntity<?> captureSaml(HttpServletRequest request,
                                         @RequestParam(name = ControllerConstants.PARAM_SAML_RESPONSE, required = false) String samlResponse) {
        // Only accept SAMLResponse form field. Try case-insensitive fallback.
        if (samlResponse == null || samlResponse.trim().isEmpty()) {
            samlResponse = request.getParameter(ControllerConstants.PARAM_SAML_RESPONSE);
            if (samlResponse == null) {
                samlResponse = request.getParameter("samlResponse");
            }
        }

        if (samlResponse == null || samlResponse.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Missing SAMLResponse parameter");
        }

        // Save samlResponse only
        SamlResponse saved = samlService.save(samlResponse);

        // Redirect to frontend with the saved id so frontend can fetch it
        String frontendUrl = String.format("%s/login?responseId=%d", frontendBaseUrl, saved.getResponseId());
        return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(frontendUrl)).build();
    }

    @GetMapping("/response/{id}")
    @Operation(summary = "Get SAML response by id", description = "Return stored SAML response record for frontend to process and validate")
    public ResponseEntity<?> getResponse(@PathVariable Long id) {
        Optional<SamlResponse> opt = samlService.findById(id);
        return opt.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/responses")
    @Operation(summary = "Get SAML responses", description = "Return list of stored SAML responses")
    public ResponseEntity<List<SamlResponse>> getAllResponses() {
        List<SamlResponse> list = samlService.findAll();
        return ResponseEntity.ok(list);
    }
}
