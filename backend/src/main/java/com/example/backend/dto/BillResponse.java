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
public class BillResponse {
	private Long orderId;
	private String userName;
	private String email;
	private BigDecimal actualTotal;
	private BigDecimal optimizedTotal;
	private BigDecimal savings;
	private List<String> appliedCombos;
	private List<AppliedComboDetail> appliedComboDetails;
	private List<BillLineItem> breakdown;
	private List<BillLineItem> optimizedBreakdown;
}
