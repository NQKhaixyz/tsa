package com.tsamaster.modules.payment.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PaymentTransaction {
    private Long id;
    private String tid;
    private String description;
    private long amount;

    @JsonProperty("cusum_balance")
    private long cusumBalance;

    private String when;

    @JsonProperty("bank_sub_acc_id")
    private String bankSubAccId;
}
