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
public class ComboResponse {
	private Long id;
	private String name;
	private BigDecimal comboPrice;
	private BigDecimal actualPrice;
	private BigDecimal savings;
	private List<Long> productIds;
	private List<String> productNames;
}
