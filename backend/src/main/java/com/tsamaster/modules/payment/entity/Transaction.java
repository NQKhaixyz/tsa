package com.tsamaster.modules.payment.entity;

import com.tsamaster.modules.common.entity.BaseEntity;
import com.tsamaster.modules.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "transactions")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Transaction extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 20)
    private String type;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "PENDING";

    @Column(name = "reference_code", unique = true, length = 100)
    private String referenceCode;

    @Column(length = 500)
    private String description;

    @Column(name = "payment_method", length = 30)
    private String paymentMethod;
}
