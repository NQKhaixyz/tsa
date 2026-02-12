package com.tsamaster.modules.payment.controller;

import com.tsamaster.modules.payment.dto.PaymentWebhookPayload;
import com.tsamaster.modules.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/webhooks")
@RequiredArgsConstructor
public class PaymentWebhookController {

    private final PaymentService paymentService;

    @Value("${app.payment.webhook-secret}")
    private String webhookSecret;

    @PostMapping("/payment")
    public ResponseEntity<String> handlePaymentWebhook(
            @RequestHeader(value = "Secure-Token", required = false) String token,
            @RequestBody PaymentWebhookPayload payload) {
        if (!webhookSecret.equals(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid token");
        }
        paymentService.processWebhook(payload);
        return ResponseEntity.ok("OK");
    }
}
