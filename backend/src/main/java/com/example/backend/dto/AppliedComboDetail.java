package com.example.backend.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppliedComboDetail {
	private String comboName;
	private int quantityApplied;
	private BigDecimal totalPrice;
	private List<String> productNames;
}
