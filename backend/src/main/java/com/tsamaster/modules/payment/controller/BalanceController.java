package com.tsamaster.modules.payment.controller;

import com.tsamaster.modules.auth.security.SecurityUtils;
import com.tsamaster.modules.common.dto.ApiResponse;
import com.tsamaster.modules.payment.dto.BalanceResponse;
import com.tsamaster.modules.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
@Tag(name = "Payment")
public class BalanceController {

    private final PaymentService paymentService;

    @GetMapping("/balance")
    public ApiResponse<BalanceResponse> getBalance() {
        Long userId = SecurityUtils.getCurrentUserId();
        return ApiResponse.ok(paymentService.getBalance(userId));
    }
}
