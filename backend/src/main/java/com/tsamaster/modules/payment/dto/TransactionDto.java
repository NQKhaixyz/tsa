package com.tsamaster.modules.payment.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionDto {
    private Long id;
    private BigDecimal amount;
    private String type;
    private String status;
    private String description;
    private String paymentMethod;
    private LocalDateTime createdAt;
}
