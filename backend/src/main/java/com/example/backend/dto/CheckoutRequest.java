package com.example.backend.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequest {
	@NotBlank(message="name is required")
	private String name;
	
	
	@NotBlank(message="email is required")
	@Email(message="invalid email format")
	private String email;
	
	@Valid
	@NotEmpty(message="cart cannot be empty")
	private List<CartItemRequest> items;
	
}
