package com.example.backend.service;

import com.example.backend.dto.*;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.*;
import com.example.backend.repository.ComboRepository;
import com.example.backend.repository.OrderRepository;
import com.example.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BillingService {

    private final ProductRepository productRepository;
    private final ComboRepository comboRepository;
    private final OrderRepository orderRepository;

    @Transactional(readOnly = true)
    public BillResponse preview(BillPreviewRequest request) {
        Map<Long, Integer> quantities = mergeAndValidateQuantities(request.getItems());
        Map<Long, Product> productMap = loadProducts(quantities);

        BigDecimal actualTotal = BigDecimal.ZERO;
        List<BillLineItem> actualBreakdown = new ArrayList<>();
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product product = productMap.get(entry.getKey());
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(entry.getValue()));
            actualTotal = actualTotal.add(lineTotal);
            actualBreakdown.add(BillLineItem.builder()
                .description(product.getName() + " x" + entry.getValue())
                .amount(lineTotal)
                .type("ITEM")
                .build());
        }

        Map<Long, Integer> remaining = new HashMap<>(quantities);
        BigDecimal optimizedTotal = BigDecimal.ZERO;
        List<String> appliedCombos = new ArrayList<>();
        List<AppliedComboDetail> appliedComboDetails = new ArrayList<>();
        List<BillLineItem> optimizedBreakdown = new ArrayList<>();

        List<Combo> combos = comboRepository.findAllWithProducts();
        combos.sort((a, b) -> {
            BigDecimal savingsA = comboActualPrice(a).subtract(a.getComboPrice());
            BigDecimal savingsB = comboActualPrice(b).subtract(b.getComboPrice());
            return savingsB.compareTo(savingsA);
        });

        for (Combo combo : combos) {
            Map<Long, Integer> required = new HashMap<>();
            for (Product cp : combo.getProducts()) {
                required.merge(cp.getId(), 1, Integer::sum);
            }

            int times = Integer.MAX_VALUE;
            for (Map.Entry<Long, Integer> req : required.entrySet()) {
                int available = remaining.getOrDefault(req.getKey(), 0);
                times = Math.min(times, available / req.getValue());
            }

            if (times > 0) {
                for (Map.Entry<Long, Integer> req : required.entrySet()) {
                    remaining.merge(req.getKey(), -(times * req.getValue()), Integer::sum);
                }

                BigDecimal comboLineTotal = combo.getComboPrice().multiply(BigDecimal.valueOf(times));
                optimizedTotal = optimizedTotal.add(comboLineTotal);

                String label = combo.getName() + (times > 1 ? " x" + times : "");
                appliedCombos.add(label);
                appliedComboDetails.add(AppliedComboDetail.builder()
                    .comboName(combo.getName())
                    .quantityApplied(times)
                    .totalPrice(comboLineTotal)
                    .productNames(combo.getProducts().stream().map(Product::getName).collect(Collectors.toList()))
                    .build());
                optimizedBreakdown.add(BillLineItem.builder()
                    .description("Combo: " + label)
                    .amount(comboLineTotal)
                    .type("COMBO")
                    .build());
            }
        }

        for (Map.Entry<Long, Integer> entry : remaining.entrySet()) {
            if (entry.getValue() > 0) {
                Product product = productMap.get(entry.getKey());
                BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(entry.getValue()));
                optimizedTotal = optimizedTotal.add(lineTotal);
                optimizedBreakdown.add(BillLineItem.builder()
                    .description(product.getName() + " x" + entry.getValue())
                    .amount(lineTotal)
                    .type("ITEM")
                    .build());
            }
        }

        return BillResponse.builder()
            .actualTotal(actualTotal)
            .optimizedTotal(optimizedTotal)
            .savings(actualTotal.subtract(optimizedTotal))
            .appliedCombos(appliedCombos)
            .appliedComboDetails(appliedComboDetails)
            .breakdown(actualBreakdown)
            .optimizedBreakdown(optimizedBreakdown)
            .build();
    }

    @Transactional
    public BillResponse checkout(CheckoutRequest request) {

        
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (CartItemRequest item : request.getItems()) {
            quantities.merge(item.getProductId(), item.getQuantity(), Integer::sum);
        }

       
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            int qty = entry.getValue();
            if (qty < 1 || qty > 9) {
                throw new com.example.backend.exception.ValidationException(
                    "Merged quantity " + qty + " for productId " + entry.getKey() +
                    " is out of range [1, 9]."
                );
            }
        }

       
        Map<Long, Product> productMap = new HashMap<>();
        for (Long productId : quantities.keySet()) {
            Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Product not found with id: " + productId));
            productMap.put(productId, product);
        }

        
        BigDecimal actualTotal = BigDecimal.ZERO;
        List<BillLineItem> actualBreakdown = new ArrayList<>();

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product p = productMap.get(entry.getKey());
            BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(entry.getValue()));
            actualTotal = actualTotal.add(lineTotal);
            actualBreakdown.add(BillLineItem.builder()
                .description(p.getName() + " ×" + entry.getValue())
                .amount(lineTotal)
                .type("ITEM")
                .build());
        }

        Map<Long, Integer> remaining = new HashMap<>(quantities);
        BigDecimal optimizedTotal = BigDecimal.ZERO;
        List<String> appliedCombos = new ArrayList<>();
        List<BillLineItem> optimizedBreakdown = new ArrayList<>();

       
        List<Combo> combos = comboRepository.findAllWithProducts();

        
        combos.sort((a, b) -> {
            BigDecimal savingsA = comboActualPrice(a).subtract(a.getComboPrice());
            BigDecimal savingsB = comboActualPrice(b).subtract(b.getComboPrice());
            return savingsB.compareTo(savingsA);
        });

        for (Combo combo : combos) {
            Map<Long, Integer> required = new HashMap<>();
            for (Product cp : combo.getProducts()) {
                required.merge(cp.getId(), 1, Integer::sum);
            }

          
            int times = Integer.MAX_VALUE;
            for (Map.Entry<Long, Integer> req : required.entrySet()) {
                int available = remaining.getOrDefault(req.getKey(), 0);
                times = Math.min(times, available / req.getValue());
            }

            if (times > 0) {
                
                for (Map.Entry<Long, Integer> req : required.entrySet()) {
                    remaining.merge(req.getKey(), -(times * req.getValue()), Integer::sum);
                }

                BigDecimal comboLineTotal = combo.getComboPrice().multiply(BigDecimal.valueOf(times));
                optimizedTotal = optimizedTotal.add(comboLineTotal);

                String label = combo.getName() + (times > 1 ? " ×" + times : "");
                appliedCombos.add(label);
                optimizedBreakdown.add(BillLineItem.builder()
                    .description("🎁 " + label)
                    .amount(comboLineTotal)
                    .type("COMBO")
                    .build());

                log.info("Applied combo '{}' × {} — saves ₹{}",
                    combo.getName(), times,
                    comboActualPrice(combo).subtract(combo.getComboPrice())
                        .multiply(BigDecimal.valueOf(times)));
            }
        }

   
        for (Map.Entry<Long, Integer> entry : remaining.entrySet()) {
            if (entry.getValue() > 0) {
                Product p = productMap.get(entry.getKey());
                BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(entry.getValue()));
                optimizedTotal = optimizedTotal.add(lineTotal);
                optimizedBreakdown.add(BillLineItem.builder()
                    .description(p.getName() + " ×" + entry.getValue())
                    .amount(lineTotal)
                    .type("ITEM")
                    .build());
            }
        }

        BigDecimal savings = actualTotal.subtract(optimizedTotal);

        
        Order order = Order.builder()
            .userName(request.getName())
            .email(request.getEmail())
            .actualBill(actualTotal)
            .optimizedBill(optimizedTotal)
            .appliedCombos(appliedCombos)
            .createdAt(LocalDateTime.now())
            .build();

        List<OrderItem> orderItems = quantities.entrySet().stream()
            .map(entry -> {
                Product p = productMap.get(entry.getKey());
                return OrderItem.builder()
                    .order(order)
                    .productId(p.getId())
                    .productName(p.getName())
                    .quantity(entry.getValue())
                    .unitPrice(p.getPrice())
                    .build();
            })
            .collect(Collectors.toList());

        order.setOrderItems(orderItems);
        Order saved = orderRepository.save(order);

        log.info("Order #{} saved — actualTotal={} optimizedTotal={} savings={}",
            saved.getId(), actualTotal, optimizedTotal, savings);

       
        return BillResponse.builder()
            .orderId(saved.getId())
            .userName(request.getName())
            .email(request.getEmail())
            .actualTotal(actualTotal)
            .optimizedTotal(optimizedTotal)
            .savings(savings)
            .appliedCombos(appliedCombos)
            .appliedComboDetails(buildAppliedComboDetails(appliedCombos, combos))
            .breakdown(actualBreakdown)
            .optimizedBreakdown(optimizedBreakdown)
            .build();
    }

    private Map<Long, Integer> mergeAndValidateQuantities(List<CartItemRequest> items) {
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (CartItemRequest item : items) {
            quantities.merge(item.getProductId(), item.getQuantity(), Integer::sum);
        }

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            int qty = entry.getValue();
            if (qty < 1 || qty > 9) {
                throw new com.example.backend.exception.ValidationException(
                    "Merged quantity " + qty + " for productId " + entry.getKey()
                        + " is out of range [1, 9].");
            }
        }
        return quantities;
    }

    private Map<Long, Product> loadProducts(Map<Long, Integer> quantities) {
        Map<Long, Product> productMap = new HashMap<>();
        for (Long productId : quantities.keySet()) {
            Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Product not found with id: " + productId));
            productMap.put(productId, product);
        }
        return productMap;
    }

    private List<AppliedComboDetail> buildAppliedComboDetails(List<String> appliedComboLabels, List<Combo> combos) {
        List<AppliedComboDetail> details = new ArrayList<>();
        for (String label : appliedComboLabels) {
            Combo combo = combos.stream()
                .filter(c -> label.startsWith(c.getName()))
                .findFirst()
                .orElse(null);
            if (combo == null) {
                continue;
            }

            int quantityApplied = 1;
            String suffix = label.substring(combo.getName().length()).trim();
            if (!suffix.isEmpty()) {
                String digits = suffix.replaceAll("\\D", "");
                if (!digits.isEmpty()) {
                    quantityApplied = Integer.parseInt(digits);
                }
            }

            details.add(AppliedComboDetail.builder()
                .comboName(combo.getName())
                .quantityApplied(quantityApplied)
                .totalPrice(combo.getComboPrice().multiply(BigDecimal.valueOf(quantityApplied)))
                .productNames(combo.getProducts().stream().map(Product::getName).collect(Collectors.toList()))
                .build());
        }
        return details;
    }

    private List<AppliedComboDetail> toAppliedComboDetails(List<String> appliedComboLabels, List<Combo> combos) {
        List<AppliedComboDetail> details = new ArrayList<>();
        for (String label : appliedComboLabels) {
            String[] split = label.split(" Ã— ");
            String comboName = split[0];
            int quantityApplied = split.length > 1 ? Integer.parseInt(split[1]) : 1;

            Combo combo = combos.stream()
                .filter(c -> c.getName().equals(comboName))
                .findFirst()
                .orElse(null);
            if (combo == null) {
                continue;
            }

            details.add(AppliedComboDetail.builder()
                .comboName(comboName)
                .quantityApplied(quantityApplied)
                .totalPrice(combo.getComboPrice().multiply(BigDecimal.valueOf(quantityApplied)))
                .productNames(combo.getProducts().stream().map(Product::getName).collect(Collectors.toList()))
                .build());
        }
        return details;
    }

    private BigDecimal comboActualPrice(Combo combo) {
        return combo.getProducts().stream()
            .map(Product::getPrice)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
