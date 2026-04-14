package com.example.backend.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BillPreviewRequest {
	@Valid
	@NotEmpty(message = "cart cannot be empty")
	private List<CartItemRequest> items;
}
