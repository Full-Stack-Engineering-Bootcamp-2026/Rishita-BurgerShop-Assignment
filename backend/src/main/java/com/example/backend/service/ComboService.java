package com.example.backend.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.backend.dto.ComboResponse;
import com.example.backend.model.Combo;
import com.example.backend.model.Product;
import com.example.backend.repository.ComboRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ComboService {

	private final ComboRepository comboRepository;

	public List<ComboResponse> getAllCombos() {
		return comboRepository.findAllWithProducts().stream()
			.map(this::toResponse)
			.collect(Collectors.toList());
	}

	private ComboResponse toResponse(Combo combo) {
		BigDecimal actualPrice = combo.getProducts().stream()
			.map(Product::getPrice)
			.reduce(BigDecimal.ZERO, BigDecimal::add);

		return ComboResponse.builder()
			.id(combo.getId())
			.name(combo.getName())
			.comboPrice(combo.getComboPrice())
			.actualPrice(actualPrice)
			.savings(actualPrice.subtract(combo.getComboPrice()))
			.productIds(combo.getProducts().stream().map(Product::getId).collect(Collectors.toList()))
			.productNames(combo.getProducts().stream().map(Product::getName).collect(Collectors.toList()))
			.build();
	}
}
