package com.example.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemRequest {
	@NotNull(message = "Product ID required!!")
	private Long productId;

	@Min(value = 1, message = "quantity must be atleast 1")
	@Max(value = 9, message = "quantity cannot be more than 9")
	private int quantity;
}
