package com.sterling.wallet.controller;

import com.sterling.wallet.entity.BankAccount;
import com.sterling.wallet.service.BankAccountService;
import com.sterling.wallet.service.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Razorpay payment endpoints.
 * POST /api/razorpay/create-order  → creates Razorpay order
 * POST /api/razorpay/verify        → verifies payment + credits wallet
 */
@RestController
@RequestMapping("/api/razorpay")
@RequiredArgsConstructor
public class RazorpayController {

    private final RazorpayService razorpayService;
    private final BankAccountService bankAccountService;

    /**
     * Step 1: Frontend calls this to create a Razorpay order.
     * Returns orderId that Razorpay checkout needs.
     */
    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> req) {
        Long userId    = Long.valueOf(req.get("userId").toString());
        BigDecimal amount = new BigDecimal(req.get("amount").toString());
        Map<String, Object> order = razorpayService.createOrder(userId, amount);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    /**
     * Step 2: After Razorpay checkout success, frontend calls this.
     * Verifies signature → credits wallet.
     */
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(@RequestBody Map<String, Object> req) {
        Long userId              = Long.valueOf(req.get("userId").toString());
        BigDecimal amount        = new BigDecimal(req.get("amount").toString());
        String razorpayOrderId   = req.get("razorpayOrderId").toString();
        String razorpayPaymentId = req.get("razorpayPaymentId").toString();
        String razorpaySignature = req.get("razorpaySignature").toString();

        Map<String, Object> result = razorpayService.verifyAndCredit(
                userId, amount, razorpayOrderId, razorpayPaymentId, razorpaySignature);

        return ResponseEntity.ok(result);
    }

    // ── Bank Account endpoints ─────────────────────────────────────────────

    @PostMapping("/bank-accounts/{userId}")
    public ResponseEntity<BankAccount> linkBankAccount(
            @PathVariable Long userId,
            @RequestBody Map<String, String> req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bankAccountService.linkBankAccount(userId, req));
    }

    @GetMapping("/bank-accounts/{userId}")
    public ResponseEntity<List<BankAccount>> getBankAccounts(@PathVariable Long userId) {
        return ResponseEntity.ok(bankAccountService.getBankAccounts(userId));
    }

    @PutMapping("/bank-accounts/{userId}/{accountId}/primary")
    public ResponseEntity<BankAccount> setPrimary(
            @PathVariable Long userId,
            @PathVariable Long accountId) {
        return ResponseEntity.ok(bankAccountService.setPrimary(userId, accountId));
    }

    @DeleteMapping("/bank-accounts/{userId}/{accountId}")
    public ResponseEntity<Map<String, String>> removeBankAccount(
            @PathVariable Long userId,
            @PathVariable Long accountId) {
        bankAccountService.removeBankAccount(userId, accountId);
        return ResponseEntity.ok(Map.of("message", "Bank account removed"));
    }
}
