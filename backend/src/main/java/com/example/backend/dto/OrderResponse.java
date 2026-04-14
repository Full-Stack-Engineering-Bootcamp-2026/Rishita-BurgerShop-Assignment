package com.example.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
	private Long id;
	private String userName;
	private String email;
	private BigDecimal actualBill;
	private BigDecimal optimizedBill;
	private BigDecimal savings;
	private List<String>  appliedCombos;
	private List<OrderItemResponse> items;
	private LocalDateTime createdAt;
}
