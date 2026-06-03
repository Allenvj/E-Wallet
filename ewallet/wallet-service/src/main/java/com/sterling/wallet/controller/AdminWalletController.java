package com.sterling.wallet.controller;

import com.sterling.wallet.dto.WalletResponse;
import com.sterling.wallet.entity.Wallet;
import com.sterling.wallet.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Admin-only wallet monitoring endpoints.
 */
@RestController
@RequestMapping("/api/admin/wallets")
@RequiredArgsConstructor
public class AdminWalletController {

    private final WalletRepository walletRepository;

    /**
     * GET /api/admin/wallets/all
     * Get all wallets in the system.
     */
    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> getAllWallets() {
        List<Map<String, Object>> result = walletRepository.findAll()
                .stream()
                .map(w -> Map.<String, Object>of(
                        "id",           w.getId(),
                        "userId",       w.getUserId(),
                        "walletNumber", w.getWalletNumber(),
                        "balance",      w.getBalance(),
                        "status",       w.getStatus().name(),
                        "createdAt",    w.getCreatedAt().toString()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/admin/wallets/stats
     * Get wallet statistics.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getWalletStats() {
        List<Wallet> all = walletRepository.findAll();

        BigDecimal totalBalance = all.stream()
                .map(Wallet::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long activeWallets = all.stream()
                .filter(w -> w.getStatus().name().equals("ACTIVE"))
                .count();

        return ResponseEntity.ok(Map.of(
                "totalWallets",   all.size(),
                "activeWallets",  activeWallets,
                "totalBalance",   totalBalance
        ));
    }
}
