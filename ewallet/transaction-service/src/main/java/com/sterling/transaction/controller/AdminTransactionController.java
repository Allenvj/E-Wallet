package com.sterling.transaction.controller;

import com.sterling.transaction.dto.TransactionResponse;
import com.sterling.transaction.entity.TransactionStatus;
import com.sterling.transaction.entity.TransactionType;
import com.sterling.transaction.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Admin-only transaction monitoring endpoints.
 */
@RestController
@RequestMapping("/api/admin/transactions")
@RequiredArgsConstructor
public class AdminTransactionController {

    private final TransactionRepository transactionRepository;

    /**
     * GET /api/admin/transactions/all
     * Get every transaction in the system.
     */
    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> getAllTransactions() {
        List<Map<String, Object>> result = transactionRepository.findAll()
                .stream()
                .map(t -> Map.<String, Object>of(
                        "id",             t.getId(),
                        "referenceId",    t.getReferenceId(),
                        "senderUserId",   t.getSenderUserId(),
                        "receiverUserId", t.getReceiverUserId(),
                        "amount",         t.getAmount(),
                        "type",           t.getType().name(),
                        "status",         t.getStatus().name(),
                        "description",    t.getDescription() != null ? t.getDescription() : "",
                        "createdAt",      t.getCreatedAt().toString()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/admin/transactions/stats
     * Get transaction statistics for dashboard.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getTransactionStats() {
        var all = transactionRepository.findAll();

        long totalCount     = all.size();
        long successCount   = all.stream().filter(t -> t.getStatus() == TransactionStatus.SUCCESS).count();
        long failedCount    = all.stream().filter(t -> t.getStatus() == TransactionStatus.FAILED).count();
        long transferCount  = all.stream().filter(t -> t.getType() == TransactionType.TRANSFER).count();
        long paymentCount   = all.stream().filter(t -> t.getType() == TransactionType.MERCHANT_PAYMENT).count();

        BigDecimal totalVolume = all.stream()
                .filter(t -> t.getStatus() == TransactionStatus.SUCCESS)
                .map(t -> t.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ResponseEntity.ok(Map.of(
                "totalTransactions",  totalCount,
                "successful",         successCount,
                "failed",             failedCount,
                "transfers",          transferCount,
                "merchantPayments",   paymentCount,
                "totalVolume",        totalVolume
        ));
    }
}
