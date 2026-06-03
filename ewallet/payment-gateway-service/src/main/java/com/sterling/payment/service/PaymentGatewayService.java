package com.sterling.payment.service;

import com.sterling.payment.entity.Payment;
import com.sterling.payment.entity.PaymentStatus;
import com.sterling.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

/**
 * Mock Payment Gateway Service — simulates Razorpay behavior.
 *
 * Real flow:
 * 1. createOrder()   → generates orderId, status=CREATED
 * 2. processPayment() → simulates payment processing, 90% success rate
 * 3. verifyPayment() → confirms payment status
 * 4. refund()        → reverses a successful payment
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentGatewayService {

    private final PaymentRepository paymentRepository;
    private final Random random = new Random();

    /**
     * Step 1: Create a payment order.
     * Returns orderId that the frontend uses to initiate payment.
     */
    @Transactional
    public Map<String, Object> createOrder(Long userId, BigDecimal amount, String description) {
        String orderId   = "ORD_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        String paymentId = "PAY_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();

        Payment payment = Payment.builder()
                .paymentId(paymentId)
                .orderId(orderId)
                .userId(userId)
                .amount(amount)
                .currency("INR")
                .status(PaymentStatus.CREATED)
                .description(description != null ? description : "Sterling E-Wallet Payment")
                .build();

        paymentRepository.save(payment);

        log.info("Payment order created: orderId={}, amount=₹{}, userId={}", orderId, amount, userId);

        return Map.of(
                "orderId",       orderId,
                "paymentId",     paymentId,
                "amount",        amount,
                "currency",      "INR",
                "status",        "CREATED",
                "gatewayName",   "Sterling Pay (Powered by Razorpay)",
                "description",   payment.getDescription()
        );
    }

    /**
     * Step 2: Process the payment.
     * Simulates payment processing with 90% success rate.
     * In production this would call real Razorpay API.
     */
    @Transactional
    public Map<String, Object> processPayment(String orderId, String method, String details) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        if (payment.getStatus() != PaymentStatus.CREATED) {
            throw new IllegalStateException("Order already processed: " + orderId);
        }

        // Set to PROCESSING
        payment.setStatus(PaymentStatus.PROCESSING);
        payment.setMethod(method);
        paymentRepository.save(payment);

        // Simulate processing delay (mock)
        // In real Razorpay: user completes payment on their UI, webhook confirms it

        // 90% success rate simulation
        boolean paymentSuccessful = random.nextInt(10) < 9;

        if (paymentSuccessful) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setCompletedAt(LocalDateTime.now());
            log.info("Payment SUCCESS: paymentId={}, method={}, amount=₹{}",
                    payment.getPaymentId(), method, payment.getAmount());
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Payment declined by bank. Please try again.");
            log.warn("Payment FAILED: paymentId={}, method={}", payment.getPaymentId(), method);
        }

        paymentRepository.save(payment);

        return Map.of(
                "paymentId",   payment.getPaymentId(),
                "orderId",     orderId,
                "status",      payment.getStatus().name(),
                "amount",      payment.getAmount(),
                "method",      method,
                "message",     paymentSuccessful
                                ? "Payment processed successfully"
                                : payment.getFailureReason()
        );
    }

    /**
     * Step 3: Verify payment status by paymentId.
     */
    public Map<String, Object> verifyPayment(String paymentId) {
        Payment payment = paymentRepository.findByPaymentId(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found: " + paymentId));

        return Map.of(
                "paymentId",   payment.getPaymentId(),
                "orderId",     payment.getOrderId(),
                "userId",      payment.getUserId(),
                "amount",      payment.getAmount(),
                "currency",    payment.getCurrency(),
                "status",      payment.getStatus().name(),
                "method",      payment.getMethod() != null ? payment.getMethod() : "N/A",
                "createdAt",   payment.getCreatedAt().toString()
        );
    }

    /**
     * Step 4: Refund a successful payment.
     */
    @Transactional
    public Map<String, Object> refund(String paymentId, String reason) {
        Payment payment = paymentRepository.findByPaymentId(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found: " + paymentId));

        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw new IllegalStateException("Only successful payments can be refunded");
        }

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setFailureReason("Refunded: " + (reason != null ? reason : "Customer request"));
        paymentRepository.save(payment);

        log.info("Payment refunded: paymentId={}, amount=₹{}", paymentId, payment.getAmount());

        return Map.of(
                "paymentId",      paymentId,
                "refundId",       "REF_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                "amount",         payment.getAmount(),
                "status",         "REFUNDED",
                "message",        "Refund processed successfully. Amount will be credited in 3-5 business days."
        );
    }

    /**
     * Get all payments for a user.
     */
    public List<Payment> getPaymentsByUser(Long userId) {
        return paymentRepository.findByUserId(userId);
    }

    /**
     * Get all payments (admin).
     */
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    /**
     * Get payment statistics (admin dashboard).
     */
    public Map<String, Object> getStats() {
        var all = paymentRepository.findAll();
        long success  = all.stream().filter(p -> p.getStatus() == PaymentStatus.SUCCESS).count();
        long failed   = all.stream().filter(p -> p.getStatus() == PaymentStatus.FAILED).count();
        long refunded = all.stream().filter(p -> p.getStatus() == PaymentStatus.REFUNDED).count();

        BigDecimal totalRevenue = all.stream()
                .filter(p -> p.getStatus() == PaymentStatus.SUCCESS)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
                "totalPayments",  all.size(),
                "successful",     success,
                "failed",         failed,
                "refunded",       refunded,
                "totalRevenue",   totalRevenue,
                "successRate",    all.isEmpty() ? 0 : (success * 100 / all.size()) + "%"
        );
    }
}
