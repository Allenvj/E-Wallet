package com.sterling.payment.controller;

import com.sterling.payment.entity.Payment;
import com.sterling.payment.service.PaymentGatewayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Payment Gateway REST API.
 * Simulates Razorpay payment flow:
 * 1. POST /orders        → create order
 * 2. POST /process       → process payment
 * 3. GET  /verify/{id}   → verify payment
 * 4. POST /refund        → refund payment
 */
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentGatewayService paymentService;

    /**
     * POST /api/payments/orders
     * Create a payment order — first step of payment flow.
     */
    @PostMapping("/orders")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> req) {
        Long userId         = Long.valueOf(req.get("userId").toString());
        BigDecimal amount   = new BigDecimal(req.get("amount").toString());
        String description  = (String) req.getOrDefault("description", "Payment");

        Map<String, Object> order = paymentService.createOrder(userId, amount, description);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    /**
     * POST /api/payments/process
     * Process the payment for an order.
     * method: UPI | CARD | NETBANKING | WALLET
     */
    @PostMapping("/process")
    public ResponseEntity<Map<String, Object>> processPayment(@RequestBody Map<String, Object> req) {
        String orderId = (String) req.get("orderId");
        String method  = (String) req.getOrDefault("method", "UPI");
        String details = (String) req.getOrDefault("details", "");

        Map<String, Object> result = paymentService.processPayment(orderId, method, details);

        String status = (String) result.get("status");
        HttpStatus httpStatus = "SUCCESS".equals(status) ? HttpStatus.OK : HttpStatus.PAYMENT_REQUIRED;
        return ResponseEntity.status(httpStatus).body(result);
    }

    /**
     * GET /api/payments/verify/{paymentId}
     * Verify payment status.
     */
    @GetMapping("/verify/{paymentId}")
    public ResponseEntity<Map<String, Object>> verifyPayment(@PathVariable String paymentId) {
        return ResponseEntity.ok(paymentService.verifyPayment(paymentId));
    }

    /**
     * POST /api/payments/refund
     * Refund a successful payment.
     */
    @PostMapping("/refund")
    public ResponseEntity<Map<String, Object>> refund(@RequestBody Map<String, Object> req) {
        String paymentId = (String) req.get("paymentId");
        String reason    = (String) req.getOrDefault("reason", "Customer request");
        return ResponseEntity.ok(paymentService.refund(paymentId, reason));
    }

    /**
     * GET /api/payments/user/{userId}
     * Get all payments for a user.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Payment>> getUserPayments(@PathVariable Long userId) {
        return ResponseEntity.ok(paymentService.getPaymentsByUser(userId));
    }

    /**
     * GET /api/payments/admin/all
     * Admin: get all payments.
     */
    @GetMapping("/admin/all")
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    /**
     * GET /api/payments/admin/stats
     * Admin: payment statistics.
     */
    @GetMapping("/admin/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(paymentService.getStats());
    }

    /**
     * GET /api/payments/health
     * Health check.
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
                "status",  "Payment Gateway Service is running",
                "gateway", "Sterling Pay (Mock Razorpay)"
        ));
    }
}
