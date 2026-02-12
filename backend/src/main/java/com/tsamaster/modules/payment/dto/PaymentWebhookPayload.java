package com.tsamaster.modules.payment.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PaymentWebhookPayload {
    private int error;
    private List<PaymentTransaction> data;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PaymentTransaction {
        private String tid;
        private long amount;
        private String description;
        private String when;
        private String bankSubAccId;
        private String subAccId;
        private String corresponsiveName;
        private String corresponsiveAccount;
        private String corresponsiveBankId;
    }
}
