package com.example.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.backend.dto.ComboResponse;
import com.example.backend.service.ComboService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/combos")
@RequiredArgsConstructor
public class ComboController {

	private final ComboService comboService;

	@GetMapping
	public ResponseEntity<List<ComboResponse>> getAllCombos() {
		return ResponseEntity.ok(comboService.getAllCombos());
	}
}
