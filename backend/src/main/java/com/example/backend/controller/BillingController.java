package com.example.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.backend.dto.BillPreviewRequest;
import com.example.backend.dto.BillResponse;
import com.example.backend.dto.CheckoutRequest;
import com.example.backend.service.BillingService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class BillingController {
	private final BillingService billingService;

	@PostMapping("/preview")
	public ResponseEntity<BillResponse> preview(@Valid @RequestBody BillPreviewRequest request){
		return ResponseEntity.ok(billingService.preview(request));
	}
	
	@PostMapping("/checkout")
	public ResponseEntity<BillResponse> checkout(@Valid @RequestBody CheckoutRequest request){
		BillResponse response =billingService.checkout(request);
		return ResponseEntity.ok(response);
	}
}
