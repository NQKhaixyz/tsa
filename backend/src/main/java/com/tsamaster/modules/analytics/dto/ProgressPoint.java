package com.tsamaster.modules.analytics.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProgressPoint {
    private LocalDate date;
    private BigDecimal score;
}
